import type { Transicion } from '../mundo/rutas';
import type { Control } from './control';
import type { Intencion, Personaje } from './personaje';

/** Una ruta en curso: a qué celda va y por cuál anda. */
export interface Caminata { pasos: readonly Transicion[]; indice: number }

/** Escribe la intención que lleva al próximo punto de la ruta. Devuelve `false` cuando ya llegó. */
export function guiar(p: Personaje, caminata: Caminata, intencion: Intencion, control: Control, dt: number): boolean {
  intencion.moverX = 0; intencion.moverY = 0; intencion.saltar = false; intencion.esquivar = false;
  for (; caminata.indice < caminata.pasos.length; caminata.indice++) {
    const { x, y } = caminata.pasos[caminata.indice]!.destino, dx = x - p.x, dy = y - p.y;
    if (Math.abs(dx) < 1e-6 && Math.abs(dy) < 1e-6) continue;
    // El último tramo pide justo lo que falta: así queda centrado en la celda y dobla sin rozar.
    const paso = control.velocidad * dt;
    intencion.moverX = dx / paso; intencion.moverY = dy / paso;
    return true;
  }
  return false;
}
