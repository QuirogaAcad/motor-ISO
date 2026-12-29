import { z } from 'zod';

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), hoja = z.string().regex(/^[a-z0-9-]+\.png$/), color = z.string().regex(/^#[0-9a-f]{6}$/);

/** Un bloque mide una celda y dos alturas. */
export const fichaBloque = z.object({
  id: z.number().int().min(1).max(65535), nombre: id,
  imagen: hoja,
  /** Es una escalera que sube hacia ahí. */
  direccion: z.enum(['norte', 'sur', 'este', 'oeste']).optional(),
}).strict();
export type FichaBloque = z.infer<typeof fichaBloque>;

/** `pack.json`: todo lo que el motor necesita saber de un juego de arte. */
export const esquemaPack = z.object({
  id, nombre: z.string().min(1), version: z.string().regex(/^\d+\.\d+\.\d+$/),
  fondo: color,
  bloques: z.array(fichaBloque).min(1),
}).strict().superRefine((pack, contexto) => {
  const repetido = (que: string, lista: readonly (string | number)[]): void => { if (new Set(lista).size !== lista.length) contexto.addIssue({ code: 'custom', message: `${que} repetidos` }); };
  repetido('Ids de bloque', pack.bloques.map((uno) => uno.id)); repetido('Nombres de bloque', pack.bloques.map((uno) => uno.nombre));
});
export type Pack = z.infer<typeof esquemaPack>;

/** Hojas del terreno y de los bloques, dentro de la carpeta `terreno/` del pack. */
export function hojasTerreno({ bloques }: Pack): string[] {
  return [...new Set(bloques.map(({ imagen }) => imagen))];
}
