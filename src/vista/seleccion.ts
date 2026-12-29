import type { MundoChunks } from '../mundo/mundo-chunks';
import { ALTURA_CHUNK } from '../mundo/chunk';
import { desproyectar } from './proyeccion';

/** Celda cuyo techo se ve en un punto de la pantalla, ya corrido por la cámara. Prueba desde lo más alto: lo de adelante tapa. */
export function celdaEn(mundo: MundoChunks, x: number, y: number, alturaMaxima: number): { x: number; y: number; z: number } | null {
  const punto = { x: 0, y: 0 };
  for (let z = Math.min(alturaMaxima, ALTURA_CHUNK - 1); z >= 1; z--) {
    desproyectar(x, y, z, punto);
    const cx = Math.round(punto.x), cy = Math.round(punto.y);
    if (mundo.contiene(cx, cy) && mundo.obtener(cx, cy, z - 1) !== 0 && mundo.obtener(cx, cy, z) === 0) return { x: cx, y: cy, z };
  }
  return null;
}
