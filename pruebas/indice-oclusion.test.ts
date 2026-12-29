import { describe, expect, it } from 'vitest';
import { IndiceOclusion } from '../src/vista/indice-oclusion';

describe('índice de oclusión', () => {
  it('devuelve candidatos sin repetir aunque ocupen varias celdas', () => {
    const indice = new IndiceOclusion(3, 16);
    indice.agregar(0, -10, -10, 40, 40);
    indice.agregar(1, 4, 4, 2, 2);
    indice.agregar(2, 100, 100, 2, 2);
    const salida = new Uint32Array(3);
    const cantidad = indice.consultar(-5, -5, 30, 30, salida);
    expect([...salida.subarray(0, cantidad)].sort()).toEqual([0, 1]);
    expect(indice.consultar(100, 100, 1, 1, salida)).toBe(1);
    expect(salida[0]).toBe(2);
  });
  it('informa desborde sin ocultar candidatos', () => {
    const indice = new IndiceOclusion(2, 16);
    indice.agregar(0, 0, 0, 4, 4);
    indice.agregar(1, 0, 0, 4, 4);
    expect(() => indice.consultar(0, 0, 4, 4, new Uint32Array(1))).toThrow(/Capacidad/);
  });
});
