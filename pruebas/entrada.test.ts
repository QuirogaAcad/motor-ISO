import { afterEach, expect, it, vi } from 'vitest';
import { aMundo, crearEntrada } from '../src/entrada/entrada';
import { crearTeclado, type Pedido } from '../src/entrada/teclado';
import { crearIntencion } from '../src/reglas/personaje';

it('arriba en la pantalla es alejarse por los dos ejes del mundo', () => {
  const salida = { moverX: 0, moverY: 0 };
  aMundo(0, -1, salida); expect(salida.moverX).toBeCloseTo(-Math.SQRT1_2); expect(salida.moverY).toBeCloseTo(-Math.SQRT1_2);
  aMundo(1, 1, salida); expect(salida.moverX).toBeCloseTo(1); expect(salida.moverY).toBeCloseTo(0);
  aMundo(0.5, 0, salida); expect(Math.hypot(salida.moverX, salida.moverY)).toBeCloseTo(0.5);
});


afterEach(() => vi.unstubAllGlobals());

function tecladoFalso(): EventTarget {
  const ventana = new EventTarget();
  vi.stubGlobal('window', ventana);
  return ventana;
}

function pulsar(ventana: EventTarget, code: string, tipo = 'keydown', ctrlKey = false): Event {
  const evento = Object.assign(new Event(tipo, { cancelable: true }), { code, ctrlKey, metaKey: false, altKey: false });
  ventana.dispatchEvent(evento);
  return evento;
}

const nuevoPedido = (): Pedido => ({ x: 0, y: 0, saltar: false, esquivar: false });

it('conserva las teclas y el salto de una sola pulsación al no pasar configuración', () => {
  const ventana = tecladoFalso(), teclado = crearTeclado(), pedido = nuevoPedido();
  try {
    expect(pulsar(ventana, 'KeyA').defaultPrevented).toBe(true);
    pulsar(ventana, 'Space');
    teclado.leer(pedido);
    expect(pedido).toEqual({ x: -1, y: 0, saltar: true, esquivar: false });
    pulsar(ventana, 'Space');
    teclado.leer(pedido);
    expect(pedido.saltar).toBe(false);
    pulsar(ventana, 'KeyA', 'keyup');
    pulsar(ventana, 'ArrowDown');
    teclado.leer(pedido);
    expect(pedido.y).toBe(1);
    expect(pedido.x).toBe(0);
  } finally { teclado.destruir(); }
});

it('reemplaza solo las acciones indicadas y no captura teclas descartadas o atajos', () => {
  const ventana = tecladoFalso(), teclado = crearTeclado({ saltar: ['KeyJ'], izquierda: [], esquivar: ['KeyL', 'KeyQ'] }), pedido = nuevoPedido();
  try {
    expect(pulsar(ventana, 'Space').defaultPrevented).toBe(false);
    expect(pulsar(ventana, 'KeyA').defaultPrevented).toBe(false);
    expect(pulsar(ventana, 'KeyJ', 'keydown', true).defaultPrevented).toBe(false);
    teclado.leer(pedido);
    expect(pedido).toEqual({ x: 0, y: 0, saltar: false, esquivar: false });
    expect(pulsar(ventana, 'KeyJ').defaultPrevented).toBe(true);
    pulsar(ventana, 'ArrowRight');
    pulsar(ventana, 'KeyQ');
    teclado.leer(pedido);
    expect(pedido).toEqual({ x: 1, y: 0, saltar: true, esquivar: true });
    teclado.leer(pedido);
    expect(pedido.saltar).toBe(false);
    pulsar(ventana, 'KeyJ', 'keyup');
    pulsar(ventana, 'KeyJ');
    teclado.leer(pedido);
    expect(pedido.saltar).toBe(true);
  } finally { teclado.destruir(); }
  expect(pulsar(ventana, 'KeyJ').defaultPrevented).toBe(false);
});

it('pasa las teclas propias desde crearEntrada a la intención del personaje', () => {
  const ventana = tecladoFalso();
  const elemento = () => Object.assign(new EventTarget(), { append() {}, remove() {} });
  vi.stubGlobal('document', { createElement: elemento });
  vi.stubGlobal('navigator', {});
  const entrada = crearEntrada(elemento() as unknown as HTMLElement, { arriba: ['KeyI'], saltar: ['KeyJ'] });
  try {
    const intencion = crearIntencion();
    pulsar(ventana, 'KeyI');
    pulsar(ventana, 'KeyJ');
    entrada.leer(intencion);
    expect(intencion.moverX).toBeCloseTo(-Math.SQRT1_2);
    expect(intencion.moverY).toBeCloseTo(-Math.SQRT1_2);
    expect(intencion.saltar).toBe(true);
  } finally { entrada.destruir(); }
});
