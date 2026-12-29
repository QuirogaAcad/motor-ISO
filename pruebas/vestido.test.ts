import { describe, expect, it } from 'vitest';
import { crearEscena } from '../src/mundo/mapa';
import { vestirBloque, type AccesoVestido } from '../src/mundo/vestido';
import { leerMapa, pack } from './pack';

const { terreno } = pack, { paredes } = terreno, PAREDES: Record<number, string | undefined> = { 1: 'panel', 2: 'franjas' };
/** Mundo de prueba: los bloques de cada celda, de abajo hacia arriba. El 9 es una escalera. */
function acceso(columnas: Record<string, number[]>
): AccesoVestido {
  return {
    bloque: (x, y, z) => columnas[`${x},${y}`]?.[z / 2] ?? 0, pared: (id) => PAREDES[id], ocupado: () => true,
  };
}
const hojas = (mundo: AccesoVestido, x: number, y: number, z: number): string[] => vestirBloque(terreno, mundo, x, y, z).map(({ hoja }) => hoja);

describe('vestido del terreno', () => {
  it('un bloque suelto muestra sus dos paredes, el piso, las crestas y los bordes', () => {
    expect(hojas(acceso({ '0,0': [1] }), 0, 0, 0)).toEqual([paredes.panel, paredes.panel, terreno.piso, terreno.cresta, terreno.cresta, terreno.borde, terreno.borde]);
  });
  it('rodeado de vecinos iguales sólo pinta el piso', () => {
    expect(hojas(acceso({ '0,0': [1], '1,0': [1], '-1,0': [1], '0,1': [1], '0,-1': [1] }), 0, 0, 0)).toEqual([terreno.piso]);
  });
  it('debajo de otro bloque pinta sólo las paredes a la vista, con su material', () => {
    expect(hojas(acceso({ '0,0': [2, 1], '1,0': [1] }), 0, 0, 0)).toEqual([paredes.franjas]);
  });
  it('una escalera no se viste y deja ver la pared de al lado', () => {
    const mundo = acceso({ '0,0': [1], '1,0': [9] });
    expect(hojas(mundo, 1, 0, 0)).toEqual([]);
    expect(hojas(mundo, 0, 0, 0).filter((hoja) => hoja === paredes.panel)).toHaveLength(2);
  });
  it('un vecino más alto atrás da sombra', () => { expect(hojas(acceso({ '0,0': [1], '-1,0': [1, 1] }), 0, 0, 0)).toContain(terreno.sombra); });
  it('el mismo mapa siempre se viste igual', () => {
    const vestir = (): string => {
      const { mundo, bloques } = crearEscena(leerMapa('pista'), pack), ids = new Map(pack.bloques.map(({ id, pared }) => [id, pared]));
      const suyo: AccesoVestido = {
        bloque: (x, y, z) => (z >= 0 && mundo.contiene(x, y) ? mundo.obtener(x, y, z) : 0), pared: (id) => ids.get(id), ocupado: () => false,
      };
      return JSON.stringify(bloques.map(({ x, y, z }) => vestirBloque(terreno, suyo, x, y, z)));
    };
    expect(vestir()).toBe(vestir());
  });
});
