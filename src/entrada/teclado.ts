/** Lo que pide quien juega, en ejes de pantalla: x a la derecha, y hacia abajo. */
export interface Pedido {
  x: number; y: number;
}

const IZQUIERDA = ['KeyA', 'ArrowLeft'], DERECHA = ['KeyD', 'ArrowRight'], ARRIBA = ['KeyW', 'ArrowUp'], ABAJO = ['KeyS', 'ArrowDown'];
const USADAS = new Set([...IZQUIERDA, ...DERECHA, ...ARRIBA, ...ABAJO]);

export interface Teclado { /** Escribe el pedido de este paso. */ leer(pedido: Pedido): void; destruir(): void }

export function crearTeclado(): Teclado {
  const apretadas = new Set<string>(), control = new AbortController(), { signal } = control;
  const alguna = (teclas: readonly string[], donde: ReadonlySet<string> = apretadas): number => Number(teclas.some((tecla) => donde.has(tecla)));
  window.addEventListener('keydown', (evento) => {
    if (evento.ctrlKey || evento.metaKey || evento.altKey || !USADAS.has(evento.code)) return;
    evento.preventDefault();
    apretadas.add(evento.code);
  }, { signal });
  window.addEventListener('keyup', ({ code }) => { apretadas.delete(code); }, { signal });
  window.addEventListener('blur', () => { apretadas.clear(); }, { signal });
  return {
    leer(pedido) {
      pedido.x = alguna(DERECHA) - alguna(IZQUIERDA); pedido.y = alguna(ABAJO) - alguna(ARRIBA);
    },
    destruir() { control.abort(); },
  };
}
