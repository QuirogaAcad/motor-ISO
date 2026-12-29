import type { Chunk } from './chunk';
import type { PropUbicado } from './props';
import { espacioLibre, type TiposBloque } from './superficies';

const EPS = 1e-9;

/** Recorre las celdas que toca un cuerpo de una celda parado en (x, y), hasta que una no cumpla. */
export function todasLasCeldas(x: number, y: number, cumple: (cx: number, cy: number) => boolean): boolean {
  const minX = Math.floor(x - 1 + EPS) + 1, maxX = Math.ceil(x + 1 - EPS) - 1, minY = Math.floor(y - 1 + EPS) + 1, maxY = Math.ceil(y + 1 - EPS) - 1;
  for (let cy = minY; cy <= maxY; cy++) for (let cx = minX; cx <= maxX; cx++) if (!cumple(cx, cy)) return false;
  return true;
}

/** Si el cuerpo entero, que mide una celda, entra ahí. */
export const cuerpoLibre = (chunk: Chunk, tipos: TiposBloque, props: readonly PropUbicado[], x: number, y: number, z: number): boolean =>
  todasLasCeldas(x, y, (cx, cy) => chunk.contiene(cx, cy) && espacioLibre(chunk, tipos, cx, cy, z, props));
