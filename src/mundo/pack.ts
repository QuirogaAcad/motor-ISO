import { z } from 'zod';
import { fichaProp } from './props';
import type { TiposBloque } from './superficies';
import { fichaPersonaje } from '../reglas/ficha';

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), hoja = z.string().regex(/^[a-z0-9-]+\.png$/), color = z.string().regex(/^#[0-9a-f]{6}$/);
const probabilidad = z.number().min(0).max(1);
/** Cantidad de detalles de la hoja: 8 cuadros de 32×24. */
export const DETALLES_POR_HOJA = 8;
const detalle = z.number().int().min(0).max(DETALLES_POR_HOJA - 1);

/** Un bloque mide una celda y dos alturas. */
export const fichaBloque = z.object({
  id: z.number().int().min(1).max(65535), nombre: id,
  imagen: hoja,
  /** Qué pared lo viste. Sin ella se ve su `imagen` entera, como en una escalera. */
  pared: id.optional(),
  /** Es una escalera que sube hacia ahí. */
  direccion: z.enum(['norte', 'sur', 'este', 'oeste']).optional(),
}).strict();
export type FichaBloque = z.infer<typeof fichaBloque>;

/** Las hojas que visten el terreno y cuánto detalle llevan. */
export const fichaTerreno = z.object({
  /** 4×4 celdas que se repiten sin costura. */
  piso: hoja,
  /** Pisos por esquinas: 16 combinaciones × 16 celdas del paño. */
  pisos: z.record(id, z.object({
    hoja,
    /** `profundo` no se pisa. `espeso` se cruza despacio, a esa parte de la velocidad. */
    liquido: z.enum(['profundo', 'espeso']).optional(), velocidad: z.number().min(0.2).max(1).default(1),
    /** Color de la onda que se abre alrededor de quien lo cruza. */
    onda: color.default('#ffffff'),
  }).strict()),
  paredes: z.record(id, hoja),
  borde: hoja, cresta: hoja, sombra: hoja,
  detalles: z.object({
    hoja, enCampo: probabilidad, enBorde: probabilidad,
    /** Cada mancha de 4×4 celdas elige un grupo, así los detalles iguales quedan juntos. */
    grupos: z.array(z.array(detalle).min(1)).min(1),
    juntoAPared: z.array(detalle).min(1),
  }).strict(),
  /** Tinte por nivel, de abajo hacia arriba. El último vale para el resto. */
  luzPorAltura: z.array(color).min(1),
}).strict();
export type FichaTerreno = z.infer<typeof fichaTerreno>;

/** `pack.json`: todo lo que el motor necesita saber de un juego de arte. */
export const esquemaPack = z.object({
  id, nombre: z.string().min(1), version: z.string().regex(/^\d+\.\d+\.\d+$/),
  fondo: color,
  bloques: z.array(fichaBloque).min(1),
  terreno: fichaTerreno,
  objetos: z.array(fichaProp),
  personajes: z.array(fichaPersonaje).min(1),
}).strict().superRefine((pack, contexto) => {
  const repetido = (que: string, lista: readonly (string | number)[]): void => { if (new Set(lista).size !== lista.length) contexto.addIssue({ code: 'custom', message: `${que} repetidos` }); };
  repetido('Ids de bloque', pack.bloques.map((uno) => uno.id)); repetido('Nombres de bloque', pack.bloques.map((uno) => uno.nombre));
  repetido('Objetos', pack.objetos.map((uno) => uno.id)); repetido('Personajes', pack.personajes.map((uno) => uno.id));
  for (const { nombre, pared } of pack.bloques) if (pared && !pack.terreno.paredes[pared]) contexto.addIssue({ code: 'custom', message: `El bloque ${nombre} pide la pared ${pared}, que no existe` });
});
export type Pack = z.infer<typeof esquemaPack>;

/** Hojas del terreno y de los bloques, dentro de la carpeta `terreno/` del pack. */
export function hojasTerreno({ bloques, terreno }: Pack): string[] {
  const { piso, pisos, paredes, borde, cresta, sombra, detalles } = terreno;
  return [...new Set([...bloques.map(({ imagen }) => imagen), piso, ...Object.values(pisos).map((uno) => uno.hoja), ...Object.values(paredes), borde, cresta, sombra, detalles.hoja])];
}

/** Lo que las reglas necesitan de cada bloque. */
export const tiposDe = ({ bloques }: Pick<Pack, 'bloques'>): TiposBloque => Object.fromEntries(bloques.map(({ id: cual, direccion }) => [cual, direccion ? { solido: true, direccion } : { solido: true }]));
