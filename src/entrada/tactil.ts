import type { Pedido } from './teclado';

export interface Tactil { leer(pedido: Pedido): void; destruir(): void }
/** Cuánto se corre la palanca, en píxeles de la página. */
const RECORRIDO = 44;

/** Palanca y dos botones para jugar con los dedos. Aparecen recién con el primer toque. */
export function crearTactil(destino: HTMLElement): Tactil {
  const raiz = document.createElement('div'), base = document.createElement('div'), perilla = document.createElement('div'), control = new AbortController(), { signal } = control;
  raiz.className = 'tactil'; base.className = 'tactil-base'; perilla.className = 'tactil-perilla'; base.append(perilla); raiz.append(base); raiz.hidden = true;
  let x = 0, y = 0, saltar = false, esquivar = false, dedo: number | null = null;
  const boton = (texto: string, clase: string, alApretar: () => void): void => {
    const uno = document.createElement('button'); uno.type = 'button'; uno.textContent = texto; uno.className = `tactil-boton ${clase}`;
    uno.addEventListener('pointerdown', (evento) => { evento.preventDefault(); alApretar(); }, { signal }); raiz.append(uno);
  };
  boton('▲', 'tactil-saltar', () => { saltar = true; }); boton('»', 'tactil-esquivar', () => { esquivar = true; });
  function mover(evento: PointerEvent): void {
    if (evento.pointerId !== dedo) return;
    const { left, top, width, height } = base.getBoundingClientRect(), dx = evento.clientX - left - width / 2, dy = evento.clientY - top - height / 2, largo = Math.max(RECORRIDO, Math.hypot(dx, dy));
    x = dx / largo; y = dy / largo; perilla.style.translate = `${x * RECORRIDO}px ${y * RECORRIDO}px`;
  }
  function soltar(evento: PointerEvent): void { if (evento.pointerId === dedo) { dedo = null; x = 0; y = 0; perilla.style.translate = '0 0'; } }
  base.addEventListener('pointerdown', (evento) => { evento.preventDefault(); dedo = evento.pointerId; base.setPointerCapture(dedo); mover(evento); }, { signal });
  base.addEventListener('pointermove', mover, { signal }); base.addEventListener('pointerup', soltar, { signal }); base.addEventListener('pointercancel', soltar, { signal });
  window.addEventListener('pointerdown', ({ pointerType }) => { if (pointerType === 'touch') raiz.hidden = false; }, { signal, capture: true });
  destino.append(raiz);
  return {
    leer(pedido) {
      if (Math.hypot(x, y) > 0.15) { pedido.x = x; pedido.y = y; }
      pedido.saltar ||= saltar; pedido.esquivar ||= esquivar; saltar = false; esquivar = false;
    },
    destruir() { control.abort(); raiz.remove(); },
  };
}
