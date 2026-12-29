import { expect, it } from 'vitest';
import { encuadrar } from '../src/vista/pantalla';

it('agranda siempre en números enteros y llena la pantalla', () => {
  for (const [ancho, alto] of [[1280, 720], [1920, 1080], [2560, 1440], [3840, 2160], [390, 844]] as const) {
    const { escala, ancho: a, alto: b } = encuadrar(ancho, alto);
    expect(Number.isInteger(escala)).toBe(true); expect(a % 2 + b % 2).toBe(0);
    expect(ancho - a * escala).toBeLessThan(escala * 2); expect(alto - b * escala).toBeLessThan(escala * 2);
  }
  expect([encuadrar(1280, 720).escala, encuadrar(1920, 1080).escala, encuadrar(3840, 2160).escala]).toEqual([2, 3, 5]);
});
it('el ajuste nunca muestra menos de lo mínimo ni achica el píxel', () => {
  expect(encuadrar(1280, 720, 9).escala).toBe(3); expect(encuadrar(1280, 720, -9).escala).toBe(1);
  expect(() => encuadrar(0, 720)).toThrow(RangeError);
});
