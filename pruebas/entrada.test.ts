import { expect, it } from 'vitest';
import { aMundo } from '../src/entrada/entrada';

it('arriba en la pantalla es alejarse por los dos ejes del mundo', () => {
  const salida = { moverX: 0, moverY: 0 };
  aMundo(0, -1, salida); expect(salida.moverX).toBeCloseTo(-Math.SQRT1_2); expect(salida.moverY).toBeCloseTo(-Math.SQRT1_2);
  aMundo(1, 1, salida); expect(salida.moverX).toBeCloseTo(1); expect(salida.moverY).toBeCloseTo(0);
  aMundo(0.5, 0, salida); expect(Math.hypot(salida.moverX, salida.moverY)).toBeCloseTo(0.5);
});
