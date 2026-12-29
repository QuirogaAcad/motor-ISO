import { proyectar } from './proyeccion';

/** Segundos que tarda en recorrer buena parte de lo que le falta. */
const SUAVIZADO = 0.12;

export interface Camara {
  /** Va hacia un punto del mundo. La primera vez llega de una. */
  seguir(x: number, y: number, z: number, dt: number): void;
  /** Esquina de arriba a la izquierda de lo que se ve, en píxeles enteros. */
  esquina(ancho: number, alto: number): { x: number; y: number };
}

export function crearCamara(): Camara {
  const objetivo = { x: 0, y: 0 }, actual = { x: NaN, y: NaN }, salida = { x: 0, y: 0 };
  return {
    seguir(x, y, z, dt) {
      proyectar(x, y, z, objetivo);
      const mezcla = Number.isNaN(actual.x) ? 1 : 1 - Math.exp(-dt / SUAVIZADO);
      if (Number.isNaN(actual.x)) { actual.x = objetivo.x; actual.y = objetivo.y; }
      actual.x += (objetivo.x - actual.x) * mezcla; actual.y += (objetivo.y - actual.y) * mezcla;
    },
    esquina(ancho, alto) {
      const tiembla = 0;
      salida.x = Math.round(actual.x - ancho / 2) + tiembla; salida.y = Math.round(actual.y - 32 - alto / 2);
      return salida;
    },
  };
}
