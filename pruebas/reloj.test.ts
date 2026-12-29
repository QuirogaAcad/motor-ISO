import { describe, expect, it } from 'vitest';
import { crearRelojFijo } from '../src/entrada/reloj';

describe('reloj fijo', () => {
  it('limita los pasos por cuadro y descarta el exceso conservando la fracción', () => {
    const reloj = crearRelojFijo();
    let pasos = 0;
    const mezcla = reloj.avanzar(10.5 / 60, () => { pasos++; });
    expect(pasos).toBe(4);
    expect(mezcla).toBeCloseTo(0.5);
    expect(reloj.perdido).toBeCloseTo(6 / 60);
    reloj.avanzar(0, () => { pasos++; });
    expect(pasos).toBe(4);
  });
  it('al pausar y volver descarta acumulado y no recupera tiempo oculto', () => {
    const reloj = crearRelojFijo();
    let pasos = 0;
    const paso = () => { pasos++; };
    reloj.avanzar(0.5 / 60, paso);
    reloj.pausar();
    reloj.avanzar(300, paso);
    reloj.reanudar();
    expect(reloj.avanzar(0.5 / 60, paso)).toBeCloseTo(0.5);
    expect(pasos).toBe(0);
  });
  it('rechaza tiempos inválidos', () => {
    const reloj = crearRelojFijo();
    expect(() => reloj.avanzar(-1, () => {})).toThrow(RangeError);
    expect(() => reloj.avanzar(Infinity, () => {})).toThrow(RangeError);
  });
});
