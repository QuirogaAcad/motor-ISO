import { expect, it } from 'vitest';
import { leerMando, sinZonaMuerta } from '../src/entrada/mando';

const boton = (...cuales: number[]): { pressed: boolean }[] => Array.from({ length: 16 }, (_, i) => ({ pressed: cuales.includes(i) }));
it('la zona muerta no cambia la dirección y llega a uno en el borde', () => {
  expect(sinZonaMuerta(0.1, 0.1, 0.2)).toEqual({ x: 0, y: 0 });
  expect(sinZonaMuerta(1, 0, 0.2)).toEqual({ x: 1, y: 0 });
  const { x, y } = sinZonaMuerta(0.6, 0.3, 0.2); expect(x / y).toBeCloseTo(2);
});
it('un botón apretado cuenta una sola vez y la cruz también mueve', () => {
  const pedido = { x: 0, y: 0, saltar: false, esquivar: false }, estado = { saltar: false, esquivar: false };
  leerMando({ axes: [0, 0], buttons: boton(0, 15) }, estado, pedido); expect(pedido).toEqual({ x: 1, y: 0, saltar: true, esquivar: false });
  pedido.saltar = false; leerMando({ axes: [0, 0], buttons: boton(0) }, estado, pedido); expect(pedido.saltar).toBe(false);
});
