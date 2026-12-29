import { z } from 'zod';
import { ANCHO_CHUNK, Chunk } from './chunk';
import { MundoChunks } from './mundo-chunks';
import type { Pack } from './pack';
import { indexarProps, type PropUbicado } from './props';

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), entero = z.number().int().nonnegative(), celda = z.tuple([entero, entero]);
/** Lado máximo de un mapa, en celdas. */
export const LADO_MAXIMO = ANCHO_CHUNK * 4;

/** Un mapa entero (`mapas/<id>.json`). La columna es x y la fila es y. */
export const esquemaMapa = z.object({
  id, nombre: z.string().min(1),
  /** Qué se prueba ahí, en una línea. */
  prueba: z.string().min(1),
  /** Bloque de las partes bajas, el de las altas y desde qué nivel se usa. */
  bloques: z.object({ base: id, alta: id, altaDesde: entero }).strict(),
  /** Niveles de cada celda, de 1 a 9; `0`, donde no hay piso. Un nivel es un bloque. */
  alturas: z.array(z.string().regex(/^[0-9]+$/)).min(1),
  /** El nivel de su celda es la parte alta de la escalera. */
  escaleras: z.array(z.object({ x: entero, y: entero, hacia: z.enum(['norte', 'sur', 'este', 'oeste']) }).strict()).default([]),
  /** Pisos pintados por esquina: una fila y una columna más que las alturas. `.` deja el piso de base. */
  pisos: z.object({ leyenda: z.record(z.string().length(1), id), esquinas: z.array(z.string()) }).strict().optional(),
  objetos: z.array(z.tuple([id, entero, entero])).default([]),
  inicio: celda,
  /** Personajes que dan vueltas solos: van de un punto al otro y vuelven a empezar. */
  patrullas: z.array(z.object({ personaje: id, puntos: z.array(celda).min(2) }).strict()).default([]),
  hora: z.number().min(0).lt(24).default(12),
}).strict().superRefine((mapa, contexto) => {
  const ancho = mapa.alturas[0]!.length, fondo = mapa.alturas.length, fallar = (message: string): void => { contexto.addIssue({ code: 'custom', message }); };
  if (ancho > LADO_MAXIMO || fondo > LADO_MAXIMO || mapa.alturas.some((fila) => fila.length !== ancho)) fallar(`Las alturas tienen que ser un rectángulo de hasta ${LADO_MAXIMO}×${LADO_MAXIMO}`);
  if (mapa.pisos && (mapa.pisos.esquinas.length !== fondo + 1 || mapa.pisos.esquinas.some((fila) => fila.length !== ancho + 1))) fallar('Los pisos llevan una fila y una columna más que las alturas');
  const adentro = (que: string, x: number, y: number): void => { if (nivelDe(mapa, x, y) === 0) fallar(`${que} está fuera del piso (${x}, ${y})`); };
  adentro('El inicio', ...mapa.inicio);
  for (const { x, y } of mapa.escaleras) if (nivelDe(mapa, x, y) < 2) fallar(`La escalera de (${x}, ${y}) necesita al menos dos niveles`);
  for (const [cual, x, y] of mapa.objetos) adentro(cual, x, y);
  for (const { puntos } of mapa.patrullas) for (const [x, y] of puntos) adentro('Una patrulla', x, y);
});
export type Mapa = z.infer<typeof esquemaMapa>;

/** Nivel de una celda; 0 si está fuera del mapa o no tiene piso. */
export const nivelDe = ({ alturas }: Pick<Mapa, 'alturas'>, x: number, y: number): number => Number(alturas[y]?.[x] ?? 0);

export interface BloqueUbicado { x: number; y: number; z: number; id: number }
export interface Escena {
  mundo: MundoChunks;
  bloques: BloqueUbicado[];
  /** Piso pintado en una esquina, o `undefined` si es el de base. */
  esquina(x: number, y: number): string | undefined;
  props: readonly PropUbicado[];
  /** Con lo que se choca: los objetos y el agua profunda. */
  obstaculos: readonly PropUbicado[];
  /** El líquido espeso de cada celda que lo tiene. */
  espeso(x: number, y: number): { velocidad: number; onda: string } | undefined;
  /** Celdas cubiertas por algún líquido. */
  liquida(x: number, y: number): boolean;
}

const AGUA: PropUbicado['ficha'] = { id: 'agua-profunda', hoja: 'ninguna.png', tamano: { ancho: 1, alto: 1 }, ancla: { x: 0, y: 0 }, huella: { ancho: 1, alto: 1 }, alto: 2, solido: true, tapa: false };

/** Arma el mundo que describe un mapa con las piezas de un pack. */
export function crearEscena(mapa: Mapa, pack: Pack): Escena {
  const mundo = new MundoChunks(), bloques: BloqueUbicado[] = [], fondo = mapa.alturas.length, ancho = mapa.alturas[0]!.length;
  for (let cy = 0; cy * ANCHO_CHUNK < fondo; cy++) for (let cx = 0; cx * ANCHO_CHUNK < ancho; cx++) mundo.agregar(cx, cy, new Chunk());
  const numero = (nombre: string): number => { const bloque = pack.bloques.find((uno) => uno.nombre === nombre); if (!bloque) throw new Error(`El pack ${pack.id} no tiene el bloque ${nombre}`); return bloque.id; };
  const base = numero(mapa.bloques.base), alta = numero(mapa.bloques.alta);
  const escaleras = new Map(mapa.escaleras.map(({ x, y, hacia }) => {
    const bloque = pack.bloques.find(({ direccion }) => direccion === hacia); if (!bloque) throw new Error(`El pack ${pack.id} no tiene una escalera hacia el ${hacia}`);
    return [`${x},${y}`, bloque.id];
  }));
  for (let y = 0; y < fondo; y++) for (let x = 0; x < ancho; x++) {
    const nivel = nivelDe(mapa, x, y);
    for (let i = 0; i < nivel; i++) {
      const cual = (i === nivel - 1 ? escaleras.get(`${x},${y}`) : undefined) ?? (i > 0 && nivel >= mapa.bloques.altaDesde ? alta : base);
      mundo.colocar(x, y, i * 2, cual); mundo.colocar(x, y, i * 2 + 1, cual);
      bloques.push({ x, y, z: i * 2, id: cual });
    }
  }
  const props = mapa.objetos.map(([cual, x, y]): PropUbicado => {
    const ficha = pack.objetos.find((uno) => uno.id === cual); if (!ficha) throw new Error(`El pack ${pack.id} no tiene el objeto ${cual}`);
    return { ficha, x, y, z: nivelDe(mapa, x, y) * 2 };
  });
  const { leyenda = {}, esquinas = [] } = mapa.pisos ?? {};
  for (const cual of Object.values(leyenda)) if (!pack.terreno.pisos[cual]) throw new Error(`El pack ${pack.id} no tiene el piso ${cual}`);
  const esquina = (x: number, y: number): string | undefined => { const letra = esquinas[y]?.[x]; return letra === undefined ? undefined : leyenda[letra]; };
  const agua: PropUbicado[] = [], espesas = new Map<string, { velocidad: number; onda: string }>(), liquidas = new Set<string>();
  for (let y = 0; y < fondo; y++) for (let x = 0; x < ancho; x++) for (const [cual, { liquido, velocidad, onda }] of Object.entries(pack.terreno.pisos)) {
    if (!liquido || !nivelDe(mapa, x, y)) continue;
    // El borde pasa por el medio de la celda: con tres esquinas mojadas ya no hay dónde pisar.
    const mojadas = [[0, 0], [1, 0], [1, 1], [0, 1]].filter(([a, b]) => esquina(x + a!, y + b!) === cual).length;
    if (mojadas < 3) continue;
    liquidas.add(`${x},${y}`);
    if (liquido === 'profundo') agua.push({ ficha: AGUA, x, y, z: nivelDe(mapa, x, y) * 2 }); else espesas.set(`${x},${y}`, { velocidad, onda });
  }
  return {
    mundo, bloques,
    esquina,
    props: indexarProps(props),
    obstaculos: indexarProps([...props, ...agua]),
    espeso: (x, y) => espesas.get(`${Math.round(x)},${Math.round(y)}`),
    liquida: (x, y) => liquidas.has(`${x},${y}`),
  };
}
