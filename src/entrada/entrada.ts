import type { Intencion } from '../reglas/personaje';
import { crearTeclado, type Pedido } from './teclado';

/** Pasa de los ejes de la pantalla a los del mundo, que están girados 45°. Conserva la fuerza de la palanca. */
export function aMundo(x: number, y: number, salida: Pick<Intencion, 'moverX' | 'moverY'>): void {
  const largo = Math.max(1, Math.hypot(x, y));
  salida.moverX = (x + y) / Math.SQRT2 / largo; salida.moverY = (y - x) / Math.SQRT2 / largo;
}

export interface Entrada { /** Escribe lo que se pidió desde el paso anterior. */ leer(intencion: Intencion): void; destruir(): void }

/** Junta todo lo que puede manejar al personaje. */
export function crearEntrada(
): Entrada {
  const teclado = crearTeclado(), pedido: Pedido = { x: 0, y: 0, saltar: false, esquivar: false };
  return {
    leer(intencion) {
      teclado.leer(pedido);
      aMundo(pedido.x, pedido.y, intencion);
      intencion.saltar = pedido.saltar;
      intencion.esquivar = pedido.esquivar;
    },
    destruir() {
      teclado.destruir();
    },
  };
}
