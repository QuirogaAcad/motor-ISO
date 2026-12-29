/** Lo que pide quien juega, en ejes de pantalla: x a la derecha, y hacia abajo. */
export interface Pedido {
  x: number; y: number;
  saltar: boolean;
  esquivar: boolean;
}

const IZQUIERDA = ['KeyA', 'ArrowLeft'], DERECHA = ['KeyD', 'ArrowRight'], ARRIBA = ['KeyW', 'ArrowUp'], ABAJO = ['KeyS', 'ArrowDown'];
const SALTAR = ['Space'];
const ESQUIVAR = ['ShiftLeft', 'ShiftRight', 'KeyK'];
const USADAS = new Set([...IZQUIERDA, ...DERECHA, ...ARRIBA, ...ABAJO, ...SALTAR, ...ESQUIVAR]);

export interface Teclado { /** Escribe el pedido de este paso. */ leer(pedido: Pedido): void; destruir(): void }

export function crearTeclado(): Teclado {
  const apretadas = new Set<string>(), control = new AbortController(), { signal } = control;
  const nuevas = new Set<string>();
  const alguna = (teclas: readonly string[], donde: ReadonlySet<string> = apretadas): number => Number(teclas.some((tecla) => donde.has(tecla)));
  window.addEventListener('keydown', (evento) => {
    if (evento.ctrlKey || evento.metaKey || evento.altKey || !USADAS.has(evento.code)) return;
    evento.preventDefault();
    if (!apretadas.has(evento.code)) nuevas.add(evento.code);
    apretadas.add(evento.code);
  }, { signal });
  window.addEventListener('keyup', ({ code }) => { apretadas.delete(code); }, { signal });
  window.addEventListener('blur', () => { apretadas.clear(); }, { signal });
  return {
    leer(pedido) {
      pedido.x = alguna(DERECHA) - alguna(IZQUIERDA); pedido.y = alguna(ABAJO) - alguna(ARRIBA);
      pedido.saltar = alguna(SALTAR, nuevas) > 0;
      pedido.esquivar = alguna(ESQUIVAR, nuevas) > 0;
      nuevas.clear();
    },
    destruir() { control.abort(); },
  };
}
