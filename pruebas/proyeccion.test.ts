import { expect, it } from 'vitest';
import { CAPAS, desproyectar, profundidad, proyectar } from '../src/vista/proyeccion';

it('avanzar una celda corre medio rombo y subir una altura corre 16 píxeles', () => {
  expect(proyectar(1, 0, 0)).toEqual({ x: 32, y: 16 });
  expect(proyectar(0, 1, 0)).toEqual({ x: -32, y: 16 });
  expect(proyectar(0, 0, 1)).toEqual({ x: 0, y: -16 });
});
it('desproyectar deshace lo que hizo proyectar', () => {
  for (const [x, y, z] of [[0, 0, 0], [3, 7, 2], [-4, 2.5, 6]] as const) {
    const punto = proyectar(x, y, z), vuelta = desproyectar(punto.x, punto.y, z);
    expect(vuelta.x).toBeCloseTo(x); expect(vuelta.y).toBeCloseTo(y);
  }
});
it('lo más cercano se dibuja después, y a igual lugar manda la altura', () => {
  expect(profundidad(2, 1, 0, CAPAS.terreno)).toBeGreaterThan(profundidad(1, 1, 9, CAPAS.efectos));
  expect(profundidad(1, 1, 2, CAPAS.terreno)).toBeGreaterThan(profundidad(1, 1, 0, CAPAS.efectos));
});
