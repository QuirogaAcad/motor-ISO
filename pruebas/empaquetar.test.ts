import { describe, expect, it } from 'vitest';
import { empaquetar, medidasPaginas } from '../src/vista/empaquetar';

describe('empaquetado de franjas', () => {
  it('respeta los límites, evita solapamientos y conserva los ids', () => {
    const piezas = [{ id: 0, ancho: 32, alto: 16 }, { id: 1, ancho: 48, alto: 16 }, { id: 2, ancho: 64, alto: 32 }, { id: 3, ancho: 16, alto: 16 }];
    const resultado = empaquetar(piezas, 64);
    expect(resultado.map((p) => p.id)).toEqual([0, 1, 2, 3]);
    for (const pieza of resultado) {
      expect(pieza.x + pieza.ancho).toBeLessThanOrEqual(64);
      expect(pieza.y + pieza.alto).toBeLessThanOrEqual(64);
      for (const otra of resultado) if (pieza.id !== otra.id && pieza.pagina === otra.pagina) {
        expect(pieza.x + pieza.ancho <= otra.x || otra.x + otra.ancho <= pieza.x || pieza.y + pieza.alto <= otra.y || otra.y + otra.alto <= pieza.y).toBe(true);
      }
    }
    expect(empaquetar(piezas, 64)).toEqual(resultado);
  });
  it('rechaza piezas demasiado grandes y ids duplicados', () => {
    expect(() => empaquetar([{ id: 1, ancho: 65, alto: 1 }], 64)).toThrow();
    expect(() => empaquetar([{ id: 1, ancho: 1, alto: 1 }, { id: 1, ancho: 1, alto: 1 }], 64)).toThrow();
  });
  it('mide cada página por lo que usa', () => {
    const paginas = medidasPaginas(empaquetar([{ id: 1, ancho: 60, alto: 40 }, { id: 2, ancho: 50, alto: 40 }, { id: 3, ancho: 30, alto: 10 }], 64));
    expect(paginas).toEqual([{ ancho: 60, alto: 50 }, { ancho: 50, alto: 40 }]);
    expect(medidasPaginas([])).toEqual([]);
  });
});
