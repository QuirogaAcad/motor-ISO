import { expect, it } from 'vitest';
import { Chunk } from '../src/mundo/chunk';
import { crearTapa, ordenEntidad } from '../src/vista/orden-entidades';
import { CAPAS, profundidad } from '../src/vista/proyeccion';

/** Un piso parejo con un muro de un bloque en (22, 12). */
const chunk = new Chunk(), tipos = { 1: { solido: true } };
for (let x = 0; x < 30; x++) for (let y = 0; y < 30; y++) for (const z of x === 22 && y === 12 ? [0, 1, 2, 3] : [0, 1]) chunk.colocar(x, y, z, 1);
const orden = (x: number, y: number): number => ordenEntidad(x, y, 2, crearTapa(chunk, tipos, 2));

it('ninguna baldosa del piso que toquen los pies lo tapa', () => {
  for (let x = 13; x <= 14; x += 0.1) for (let y = 10; y <= 11; y += 0.1) for (const dx of [-0.35, 0, 0.35]) {
    // Los costados del cuerpo se corren en pantalla: suman en un eje y restan en el otro.
    expect(orden(x, y)).toBeGreaterThan(profundidad(Math.round(x + dx), Math.round(y - dx), 0, CAPAS.terreno));
  }
});
it('el muro tapa a quien está atrás y no a quien está adelante', () => {
  const muro = profundidad(22, 12, 2, CAPAS.terreno);
  for (const y of [11.6, 12, 12.4]) { expect(orden(21, y)).toBeLessThan(muro); expect(orden(23, y)).toBeGreaterThan(muro); }
});
it('entre dos en la misma diagonal queda adelante el más cercano', () => {
  expect(orden(8.3, 13.3)).toBeGreaterThan(orden(8.1, 13.2));
  expect(orden(8.3, 13.3) - orden(8.1, 13.2)).toBeLessThan(1);
});
