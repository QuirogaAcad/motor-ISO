import type { Intencion } from '../reglas/personaje';
import { leerMando, mandoEnchufado, type EstadoMando } from './mando';
import { crearTactil } from './tactil';
import { crearTeclado, type Pedido, type Teclas } from './teclado';

/** Pasa de los ejes de la pantalla a los del mundo, que están girados 45°. Conserva la fuerza de la palanca. */
export function aMundo(x: number, y: number, salida: Pick<Intencion, 'moverX' | 'moverY'>): void {
  const largo = Math.max(1, Math.hypot(x, y));
  salida.moverX = (x + y) / Math.SQRT2 / largo; salida.moverY = (y - x) / Math.SQRT2 / largo;
}

export interface Entrada { /** Escribe lo que se pidió desde el paso anterior. */ leer(intencion: Intencion): void; destruir(): void }

/** Junta todo lo que puede manejar al personaje. */
export function crearEntrada(
  destino: HTMLElement,
  teclas?: Teclas,
): Entrada {
  const teclado = crearTeclado(teclas), pedido: Pedido = { x: 0, y: 0, saltar: false, esquivar: false };
  const tactil = crearTactil(destino), estado: EstadoMando = { saltar: false, esquivar: false };
  return {
    leer(intencion) {
      teclado.leer(pedido);
      const mando = mandoEnchufado(); if (mando) leerMando(mando, estado, pedido);
      tactil.leer(pedido);
      aMundo(pedido.x, pedido.y, intencion);
      intencion.saltar = pedido.saltar;
      intencion.esquivar = pedido.esquivar;
    },
    destruir() {
      teclado.destruir();
      tactil.destruir();
    },
  };
}
