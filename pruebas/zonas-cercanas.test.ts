import { describe, expect, it } from 'vitest';
import { ANTES, crearZonasCercanas, DESPUES } from '../src/vista/zonas-cercanas';

const LADO = 256, fila = Array.from({ length: 20 }, (_, i) => ({ minX: i * LADO, minY: 0, maxX: (i + 1) * LADO, maxY: LADO }));
function preparar(): { zonas: ReturnType<typeof crearZonasCercanas>; listas: Set<number>; pasos: string[] } {
  const listas = new Set<number>(), pasos: string[] = [];
  return { listas, pasos, zonas: crearZonasCercanas(fila, { hornear(i) { expect(listas.has(i)).toBe(false); listas.add(i); pasos.push(`+${i}`); }, soltar(i) { expect(listas.has(i)).toBe(true); listas.delete(i); pasos.push(`-${i}`); } }) };
}

describe('zonas cercanas', () => {
  it('al llegar prepara lo visible y el margen de una vez', () => {
    const { zonas, listas } = preparar(); zonas.acercar(0, 0, 640, 360);
    expect([...listas]).toEqual(fila.flatMap(({ minX }, i) => (minX - 640 <= ANTES ? [i] : [])));
  });
  it('corriendo hornea de a una por cuadro y nunca muestra una zona vacía', () => {
    const { zonas, listas, pasos } = preparar(); zonas.acercar(0, 0, 640, 360);
    for (let x = 0; x < 3800; x += 8) {
      const antes = pasos.length; zonas.acercar(x, 0, 640, 360);
      expect(pasos.slice(antes).filter((paso) => paso.startsWith('+')).length).toBeLessThanOrEqual(1);
      fila.forEach(({ minX, maxX }, i) => { if (maxX >= x && minX <= x + 640) expect(listas.has(i)).toBe(true); });
    }
    expect(listas.has(0)).toBe(false); expect(zonas.listas).toBe(listas.size);
    expect(listas.size).toBeLessThanOrEqual(Math.ceil((640 + DESPUES * 2) / LADO) + 2);
  });
  it('ir y volver por el mismo borde no la rehace', () => {
    const { zonas, pasos } = preparar(); zonas.acercar(0, 0, 640, 360); zonas.acercar(LADO, 0, 640, 360); const antes = pasos.length;
    for (let i = 0; i < 10; i++) { zonas.acercar(0, 0, 640, 360); zonas.acercar(LADO, 0, 640, 360); }
    expect(pasos.length - antes).toBeLessThanOrEqual(1);
  });
});
