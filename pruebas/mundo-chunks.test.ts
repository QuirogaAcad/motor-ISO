import { describe, expect, it } from 'vitest';
import { Chunk } from '../src/mundo/chunk';
import { MundoChunks } from '../src/mundo/mundo-chunks';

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
});
