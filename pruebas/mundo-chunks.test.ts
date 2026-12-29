import { describe, expect, it } from 'vitest';
import { Chunk } from '../src/mundo/chunk';
import { MundoChunks } from '../src/mundo/mundo-chunks';
import { moverDirecto } from '../src/mundo/movimiento-directo';

describe('mundo con chunks', () => {
  it('separa coordenadas positivas y negativas sin confundir bordes', () => {
    const mundo = new MundoChunks();
    for (const x of [-1, 0, 1]) mundo.agregar(x, 0, new Chunk());
    [-1, 0, 31, 32].forEach((x, i) => { mundo.colocar(x, 0, 0, i + 1); });
    expect([-1, 0, 31, 32].map((x) => mundo.obtener(x, 0, 0))).toEqual([1, 2, 3, 4]);
    expect(mundo.contiene(-32, 0)).toBe(true);
    expect(mundo.contiene(-33, 0)).toBe(false);
    expect(() => mundo.obtener(64, 0, 0)).toThrow(RangeError);
    expect(() => { mundo.agregar(1, 0, new Chunk()); }).toThrow(/ya está/);
  });
  it('se camina de un chunk al otro sin notar el límite', () => {
    const mundo = new MundoChunks(); mundo.agregar(0, 0, new Chunk()); mundo.agregar(1, 0, new Chunk());
    for (const y of [0, 1, 2]) for (let x = 29; x <= 36; x++) for (const z of [0, 1]) mundo.colocar(x, y, z, 1);
    const posicion = { x: 30.5, y: 1, z: 2 };
    let bloqueos = 0;
    for (let i = 0; i < 40; i++) bloqueos |= moverDirecto(mundo, { 1: { solido: true } }, [], posicion, 0.1, 0);
    expect(bloqueos).toBe(0);
    expect(posicion.x).toBeCloseTo(34.5, 6); expect(posicion.y).toBe(1); expect(posicion.z).toBe(2);
  });
});
