import { describe, expect, it } from 'vitest';
import { crearEscena, nivelDe } from '../src/mundo/mapa';
import { leerMapa, mapaDe, pack } from './pack';

describe('mapas', () => {
  it('cada nivel es un bloque de dos alturas y el cero deja un hueco', () => {
    const mapa = mapaDe(['12', '03']), { mundo, bloques } = crearEscena(mapa, pack);
    expect(bloques).toHaveLength(6);
    expect([0, 1, 2, 3].map((z) => mundo.obtener(1, 0, z) !== 0)).toEqual([true, true, true, true]);
    expect(mundo.obtener(1, 0, 4)).toBe(0); expect(mundo.obtener(0, 1, 0)).toBe(0);
    expect(nivelDe(mapa, -1, 0)).toBe(0); expect(nivelDe(mapa, 5, 5)).toBe(0);
  });
  it('las partes altas usan el otro bloque y la escalera reemplaza al de arriba', () => {
    const { bloques } = crearEscena(mapaDe(['132'], { escaleras: [{ x: 2, y: 0, hacia: 'oeste' }] }), pack), nombre = (x: number, z: number): string => pack.bloques.find(({ id }) => id === bloques.find((uno) => uno.x === x && uno.z === z)?.id)!.nombre;
    expect([nombre(1, 0), nombre(1, 2), nombre(1, 4)]).toEqual(['panel', 'franjas', 'franjas']);
    expect([nombre(2, 0), nombre(2, 2)]).toEqual(['panel', 'escalera-oeste']);
  });
  it('rechaza un mapa mal armado', () => {
    expect(() => mapaDe(['11', '1'])).toThrow(/rectángulo/);
    expect(() => mapaDe(['01'])).toThrow(/inicio/);
    expect(() => mapaDe(['11'], { escaleras: [{ x: 1, y: 0, hacia: 'este' }] })).toThrow(/escalera/);
    expect(() => crearEscena(mapaDe(['1'], { bloques: { base: 'queso', alta: 'panel', altaDesde: 3 } }), pack)).toThrow(/queso/);
    expect(() => mapaDe(['1'], { objetos: [['cono', 4, 4]] })).toThrow(/cono/);
  });
  it('el agua profunda estorba y el aceite frena', () => {
    const pintado = (letra: string) => crearEscena(mapaDe(['11', '11'], { pisos: { leyenda: { w: 'agua', o: 'aceite' }, esquinas: ['...', `.${letra}${letra}`, `.${letra}${letra}`] } }), pack);
    const agua = pintado('w'), aceite = pintado('o');
    expect(agua.obstaculos.map(({ x, y }) => [x, y])).toEqual([[1, 1]]); expect(agua.espeso(1, 1)).toBeUndefined();
    expect(aceite.obstaculos).toHaveLength(0); expect(aceite.espeso(1.2, 0.8)?.velocidad).toBe(0.5); expect(aceite.espeso(0, 0)).toBeUndefined();
    expect(agua.liquida(1, 1) && aceite.liquida(1, 1)).toBe(true);
  });
  it('la pista de choques se puede armar', () => { expect(crearEscena(leerMapa('pista'), pack).bloques.length).toBeGreaterThan(400); });
});
