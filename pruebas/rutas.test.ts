import { describe, expect, it } from 'vitest';
import { Chunk } from '../src/mundo/chunk';
import { superficieInferior, superficies } from '../src/mundo/superficies';
import { buscarCamino, transiciones } from '../src/mundo/rutas';
import { fichaProp } from '../src/mundo/props';

const tipos = { 1: { solido: true }, 2: { solido: true, direccion: 'este' as const } };
const limites = { salto: 3 };
function suelo(chunk: Chunk, x: number, y: number, altura: number, id = 1): void {
  for (let z = 0; z < altura; z++) chunk.colocar(x, y, z, id);
}

describe('superficies y rutas', () => {
  it('encuentra superficies apiladas con espacio para el personaje', () => {
    const chunk = new Chunk();
    chunk.colocar(0, 0, 0, 1);
    chunk.colocar(0, 0, 5, 1);
    expect(superficies(chunk, tipos, 0, 0)).toEqual([1, 6]);
    expect(superficieInferior(chunk, tipos, 0, 0, 5.9)).toBe(1);
    expect(superficieInferior(chunk, tipos, 0, 0, 6)).toBe(6);
    expect(superficieInferior(chunk, tipos, 32, 0, 6)).toBeUndefined();
    chunk.colocar(0, 0, 3, 1);
    expect(superficies(chunk, tipos, 0, 0)).not.toContain(1);
  });
  it('camina un escalón, rechaza dos y salta tres sólo cuando se permite', () => {
    const chunk = new Chunk();
    suelo(chunk, 0, 0, 2); suelo(chunk, 1, 0, 3); suelo(chunk, 0, 1, 4); suelo(chunk, 1, 1, 5);
    const origen = { x: 0, y: 0, z: 2 };
    expect(transiciones(chunk, tipos, origen, limites).some((t) => t.destino.x === 1 && t.tipo === 'caminar')).toBe(true);
    expect(transiciones(chunk, tipos, origen, { ...limites, salto: 0 }).some((t) => t.destino.y === 1)).toBe(false);
    const salto = transiciones(chunk, tipos, { x: 1, y: 0, z: 3 }, limites);
    expect(salto.some((t) => t.destino.y === 1 && t.tipo === 'salto')).toBe(true);
    const tres = new Chunk(); suelo(tres, 0, 0, 2); suelo(tres, 1, 0, 5);
    expect(transiciones(tres, tipos, origen, limites)[0]?.tipo).toBe('salto');
  });
  it('la escalera respeta orientación y conecta ambos sentidos', () => {
    const chunk = new Chunk(); suelo(chunk, 0, 1, 2); suelo(chunk, 1, 1, 4, 2); suelo(chunk, 1, 0, 2);
    expect(transiciones(chunk, tipos, { x: 0, y: 1, z: 2 }, limites)[0]?.tipo).toBe('escalera');
    expect(transiciones(chunk, tipos, { x: 1, y: 1, z: 4 }, limites).some((t) => t.destino.x === 0 && t.tipo === 'escalera')).toBe(true);
    expect(transiciones(chunk, tipos, { x: 1, y: 0, z: 2 }, { ...limites, salto: 0 }).some((t) => t.destino.y === 1)).toBe(false);
  });
  it('A* respeta obstáculos, límites y posiciones de altura', () => {
    const chunk = new Chunk(); suelo(chunk, 0, 0, 2); suelo(chunk, 1, 0, 5); suelo(chunk, 2, 0, 5);
    expect(buscarCamino(chunk, tipos, { x: 0, y: 0, z: 2 }, { x: 2, y: 0, z: 5 }, limites)?.map((t) => t.tipo)).toEqual(['salto', 'caminar']);
    expect(buscarCamino(chunk, tipos, { x: 0, y: 0, z: 2 }, { x: 2, y: 0, z: 5 }, { ...limites, salto: 2 })).toBeNull();
  });
  it('no salta a través de un techo sobre el origen', () => {
    const chunk = new Chunk(); suelo(chunk, 0, 0, 2); suelo(chunk, 1, 0, 5); chunk.colocar(0, 0, 5, 1);
    expect(transiciones(chunk, tipos, { x: 0, y: 0, z: 2 }, limites)).toEqual([]);
  });
  it('el grafo respeta la huella de props sólidos y permite adornos', () => {
    const chunk = new Chunk(); suelo(chunk, 0, 0, 2); suelo(chunk, 1, 0, 2); suelo(chunk, 2, 0, 2);
    const ficha = fichaProp.parse({ id: 'arbol', hoja: 'arbol.png', tamano: { ancho: 32, alto: 64 }, ancla: { x: 16, y: 63 }, huella: { ancho: 1, alto: 1 }, alto: 6, solido: true, tapa: true });
    const prop = { ficha, x: 1, y: 0, z: 2 };
    expect(buscarCamino(chunk, tipos, { x: 0, y: 0, z: 2 }, { x: 2, y: 0, z: 2 }, limites, [prop])).toBeNull();
    expect(buscarCamino(chunk, tipos, { x: 0, y: 0, z: 2 }, { x: 2, y: 0, z: 2 }, limites, [{ ...prop, ficha: { ...ficha, solido: false } }])).not.toBeNull();
  });
  it('en un campo abierto devuelve el camino más corto y rodea lo que estorba', () => {
    const chunk = new Chunk(); for (let x = 0; x < 20; x++) for (let y = 0; y < 20; y++) suelo(chunk, x, y, 2);
    expect(buscarCamino(chunk, tipos, { x: 1, y: 1, z: 2 }, { x: 15, y: 12, z: 2 }, limites)).toHaveLength(25);
    for (let y = 0; y < 19; y++) for (let z = 2; z < 8; z++) chunk.colocar(8, y, z, 1);
    const ruta = buscarCamino(chunk, tipos, { x: 1, y: 1, z: 2 }, { x: 15, y: 1, z: 2 }, limites)!;
    expect(ruta).toHaveLength(14 + 18 * 2);
    expect(ruta.some(({ destino }) => destino.x === 8 && destino.y === 19)).toBe(true);
  });
});
