import { expect, it } from 'vitest';
import { crearAmbiente, luzDe } from '../src/reglas/dia';

it('al mediodía no toca los colores y a medianoche es lo más oscuro', () => {
  const luz = crearAmbiente();
  luzDe(12, luz); expect([...luz.luces]).toEqual([1, 1, 1]); expect(luz.oscuridad).toBe(0);
  luzDe(0, luz); expect(luz.oscuridad).toBeCloseTo(1);
});
it('la luz cambia sin saltos, tampoco al dar la medianoche', () => {
  const antes = luzDe(0, crearAmbiente()), ahora = crearAmbiente();
  for (let hora = 0.05; hora <= 24.1; hora += 0.05) { luzDe(hora, ahora); for (let i = 0; i < 3; i++) expect(Math.abs(ahora.luces[i]! - antes.luces[i]!)).toBeLessThan(0.05); luzDe(hora, antes); }
  expect(() => luzDe(NaN, ahora)).toThrow(RangeError);
});
