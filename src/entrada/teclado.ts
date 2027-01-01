/** Lo que pide quien juega, en ejes de pantalla: x a la derecha, y hacia abajo. */
export interface Pedido {
  x: number; y: number;
  saltar: boolean;
  esquivar: boolean;
}

/** Códigos KeyboardEvent.code por acción. Las acciones que faltan conservan sus teclas. */
export type Teclas = Partial<Record<'izquierda' | 'derecha' | 'arriba' | 'abajo' | 'saltar' | 'esquivar', readonly string[]>>;

const POR_DEFECTO: Required<Teclas> = {
  izquierda: ['KeyA', 'ArrowLeft'], derecha: ['KeyD', 'ArrowRight'], arriba: ['KeyW', 'ArrowUp'], abajo: ['KeyS', 'ArrowDown'],
  saltar: ['Space'], esquivar: ['ShiftLeft', 'ShiftRight', 'KeyK'],
};

export interface Teclado { /** Escribe el pedido de este paso. */ leer(pedido: Pedido): void; destruir(): void }

export function crearTeclado(teclas: Teclas = {}): Teclado {
  const izquierda = [...(teclas.izquierda ?? POR_DEFECTO.izquierda)], derecha = [...(teclas.derecha ?? POR_DEFECTO.derecha)];
  const arriba = [...(teclas.arriba ?? POR_DEFECTO.arriba)], abajo = [...(teclas.abajo ?? POR_DEFECTO.abajo)];
  const saltar = [...(teclas.saltar ?? POR_DEFECTO.saltar)], esquivar = [...(teclas.esquivar ?? POR_DEFECTO.esquivar)];
  const usadas = new Set([...izquierda, ...derecha, ...arriba, ...abajo, ...saltar, ...esquivar]);
  const apretadas = new Set<string>(), control = new AbortController(), { signal } = control;
  const nuevas = new Set<string>();
  const alguna = (teclas: readonly string[], donde: ReadonlySet<string> = apretadas): number => Number(teclas.some((tecla) => donde.has(tecla)));
  window.addEventListener('keydown', (evento) => {
    if (evento.ctrlKey || evento.metaKey || evento.altKey || !usadas.has(evento.code)) return;
    evento.preventDefault();
    if (!apretadas.has(evento.code)) nuevas.add(evento.code);
    apretadas.add(evento.code);
  }, { signal });
  window.addEventListener('keyup', ({ code }) => { apretadas.delete(code); }, { signal });
  window.addEventListener('blur', () => { apretadas.clear(); }, { signal });
  return {
    leer(pedido) {
      pedido.x = alguna(derecha) - alguna(izquierda); pedido.y = alguna(abajo) - alguna(arriba);
      pedido.saltar = alguna(saltar, nuevas) > 0;
      pedido.esquivar = alguna(esquivar, nuevas) > 0;
      nuevas.clear();
    },
    destruir() { control.abort(); },
  };
}
