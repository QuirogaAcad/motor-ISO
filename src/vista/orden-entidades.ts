import type { TiposBloque } from '../mundo/superficies';
import type { Chunk } from '../mundo/chunk';
import { CAPAS, profundidad } from './proyeccion';

/**
 * Orden de dibujo de quien se mueve entre celdas. Sus pies pueden pisar la baldosa siguiente, así que se dibuja
 * con esa diagonal salvo que ahí haya algo más alto que deba taparlo. La fracción ordena a los que comparten diagonal.
 */
export function ordenEntidad(x: number, y: number, z: number, tapa: (x: number, y: number) => boolean): number {
  const cx = Math.round(x), cy = Math.round(y);
  const adelante = tapa(cx + 1, cy) || tapa(cx, cy + 1) ? 0 : 1;
  const avance = Math.max(0, Math.min(1, (x + y - cx - cy + 1) / 2));
  return profundidad(cx + adelante, cy, Math.floor(z), CAPAS.entidades) + avance * 0.9;
}

/** True si en esa celda hay un bloque a la altura del cuerpo. */
export function crearTapa(chunk: Chunk, tipos: TiposBloque, z: number): (x: number, y: number) => boolean {
  const altura = Math.floor(z);
  return (x, y) => chunk.contiene(x, y) && [altura, altura + 1].some((nivel) => tipos[chunk.obtener(x, y, nivel)]?.solido === true);
}
