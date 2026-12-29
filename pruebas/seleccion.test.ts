import { expect, it } from 'vitest';
import { crearEscena } from '../src/mundo/mapa';
import { proyectar } from '../src/vista/proyeccion';
import { celdaEn } from '../src/vista/seleccion';
import { mapaDe, pack } from './pack';

it('encuentra la celda por el techo que se ve, también arriba de una plataforma', () => {
  const { mundo } = crearEscena(mapaDe(['1111', '1311', '1111', '1111']), pack);
  for (const [x, y, z] of [[1, 1, 6], [3, 2, 2], [0, 3, 2]] as const) { const punto = proyectar(x, y, z); expect(celdaEn(mundo, punto.x, punto.y, 20)).toEqual({ x, y, z }); }
  expect(celdaEn(mundo, 9999, 0, 20)).toBeNull();
});
