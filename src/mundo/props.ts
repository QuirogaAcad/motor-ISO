import { z } from 'zod';

const entero = z.number().int().positive(), color = z.string().regex(/^#[0-9a-f]{6}$/);

export const fichaProp = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/), hoja: z.string().regex(/^[a-z0-9-]+\.png$/),
  tamano: z.object({ ancho: entero, alto: entero }).strict(),
  /** Píxel del dibujo que cae en el centro de su celda. */
  ancla: z.object({ x: z.number().nonnegative(), y: z.number().nonnegative() }).strict(),
  /** Celdas que ocupa. */
  huella: z.object({ ancho: entero, alto: entero }).strict(),
  /** Cuánto mide para los choques: dos alturas son un bloque. */
  alto: entero, solido: z.boolean(),
  /** Puede esconder al personaje: cuando pasa, se le ve la silueta. */
  tapa: z.boolean(),
  /** Alumbra cuando oscurece: punto dentro del dibujo, radio en píxeles y color. */
  luz: z.object({ x: z.number().int(), y: z.number().int(), radio: entero, color }).strict().optional(),
}).strict().refine(({ ancla, tamano }) => ancla.x < tamano.ancho && ancla.y < tamano.alto, 'Ancla fuera del cuadro');
export type FichaProp = z.infer<typeof fichaProp>;
export interface PropUbicado { ficha: FichaProp; x: number; y: number; z: number }

const ocupa = ({ ficha: { solido, huella, alto }, x: px, y: py, z: pz }: PropUbicado, x: number, y: number, z: number): boolean => solido && x >= px && x < px + huella.ancho && y >= py && y < py + huella.alto && z >= pz && z < pz + alto;
const ANCHO_INDICE = 4096, indices = new WeakMap<readonly PropUbicado[], ReadonlyMap<number, readonly PropUbicado[]>>();

/** Deja anotado qué hay en cada celda de una lista que no va a cambiar más: buscar en ella deja de recorrerla entera. */
export function indexarProps(props: readonly PropUbicado[]): readonly PropUbicado[] {
  const indice = new Map<number, PropUbicado[]>();
  for (const prop of props) for (let y = 0; y < prop.ficha.huella.alto; y++) for (let x = 0; x < prop.ficha.huella.ancho; x++) {
    const clave = (prop.y + y) * ANCHO_INDICE + prop.x + x, lista = indice.get(clave);
    if (lista) lista.push(prop); else indice.set(clave, [prop]);
  }
  Object.freeze(props); indices.set(props, indice);
  return props;
}

export function propSolido(props: readonly PropUbicado[], x: number, y: number, z: number): boolean {
  if (!props.length) return false;
  const lista = indices.has(props) ? indices.get(props)!.get(y * ANCHO_INDICE + x) : props;
  if (lista) for (let i = 0; i < lista.length; i++) if (ocupa(lista[i]!, x, y, z)) return true;
  return false;
}
