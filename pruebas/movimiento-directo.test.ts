import { describe, expect, it } from 'vitest';
import { Chunk } from '../src/mundo/chunk';
import { fichaProp } from '../src/mundo/props';
import { BLOQUEO_X, BLOQUEO_Y, SIN_BLOQUEO, moverDirecto } from '../src/mundo/movimiento-directo';

const tipos = { 1: { solido: true } };
function suelo(chunk: Chunk, x: number, y: number, altura: number): void {
  for (let z = 0; z < altura; z++) chunk.colocar(x, y, z, 1);
}
function muro(chunk: Chunk, x: number, y: number, desde: number): void {
  for (let z = desde; z < desde + 3; z++) chunk.colocar(x, y, z, 1);
}
function mover(pos: { x: number; y: number; z: number }, chunk: Chunk, dx: number, dy: number, veces: number, props: Parameters<typeof moverDirecto>[2] = []): void {
  for (let i = 0; i < veces; i++) moverDirecto(chunk, tipos, props, pos, dx, dy);
}

describe('movimiento directo subcelda', () => {
  it.each([[3, false], [3.07, true]] as const)('el carril y=%s respeta la huella frente a un árbol', (y, bloqueada) => {
    const chunk = new Chunk();
    for (let x = 4; x <= 8; x++) for (let cy = 2; cy <= 4; cy++) suelo(chunk, x, cy, 2);
    const ficha = fichaProp.parse({ id: 'arbol', hoja: 'arbol-64.png', tamano: { ancho: 64, alto: 128 }, ancla: { x: 32, y: 127 }, huella: { ancho: 1, alto: 1 }, alto: 6, solido: true, tapa: true });
    const posicion = { x: 5, y, z: 2 };
    const resultado = moverDirecto(chunk, tipos, [{ ficha, x: 6, y: 4, z: 2 }], posicion, 0.1, 0);
    expect(resultado).toBe(bloqueada ? BLOQUEO_X : SIN_BLOQUEO);
    expect(posicion.x).toBe(bloqueada ? 5 : 5.1);
  });

  it('se detiene ante una pared y no ocupa la celda sólida', () => {
    const chunk = new Chunk(); suelo(chunk, 0, 0, 2); suelo(chunk, 1, 0, 2); muro(chunk, 1, 0, 2);
    const pos = { x: 0, y: 0, z: 2 };
    expect(moverDirecto(chunk, tipos, [], pos, 4 / 60, 0)).toBe(BLOQUEO_X);
    mover(pos, chunk, 4 / 60, 0, 60);
    expect(pos.x).toBe(0); expect(pos.z).toBe(2);
  });

  it('frena en una esquina formada por dos paredes y no se cuela en diagonal', () => {
    const chunk = new Chunk();
    for (const x of [0, 1]) for (const y of [0, 1]) suelo(chunk, x, y, 2);
    muro(chunk, 1, 0, 2); muro(chunk, 0, 1, 2);
    const pos = { x: 0, y: 0, z: 2 };
    expect(moverDirecto(chunk, tipos, [], pos, 4 / 60, 4 / 60)).toBe(BLOQUEO_X | BLOQUEO_Y);
    mover(pos, chunk, 4 / 60, 4 / 60, 60);
    expect(pos.x).toBe(0); expect(pos.y).toBe(0); expect(pos.z).toBe(2);
  });

  it('se desliza a lo largo de una pared al intentar una diagonal', () => {
    const chunk = new Chunk();
    for (const x of [0, 1]) for (const y of [0, 1]) suelo(chunk, x, y, 2);
    muro(chunk, 1, 0, 2);
    const pos = { x: 0, y: 0, z: 2 };
    moverDirecto(chunk, tipos, [], pos, 4 / 60, 4 / 60);
    expect(pos.x).toBe(0); expect(pos.y).toBeGreaterThan(0);
  });

  it('recorre una diagonal abierta con el mismo avance en ambos ejes', () => {
    const chunk = new Chunk();
    for (let x = 0; x <= 2; x++) for (let y = 0; y <= 2; y++) suelo(chunk, x, y, 2);
    const pos = { x: 0, y: 0, z: 2 };
    mover(pos, chunk, 4 / 60, 4 / 60, 30);
    expect(pos.x).toBeCloseTo(pos.y, 10);
    expect(pos.x).toBeGreaterThan(0.5);
    expect(pos.z).toBe(2);
  });

  it('respeta el borde del chunk y permite deslizarse a lo largo de él', () => {
    const chunk = new Chunk(); suelo(chunk, 31, 0, 2); suelo(chunk, 31, 1, 2);
    const pos = { x: 31, y: 0, z: 2 };
    expect(moverDirecto(chunk, tipos, [], pos, 4 / 60, 0)).toBe(BLOQUEO_X);
    mover(pos, chunk, 4 / 60, 0, 60);
    expect(pos.x).toBe(31);
    mover(pos, chunk, 4 / 60, 4 / 60, 10);
    expect(pos.x).toBe(31); expect(pos.y).toBeGreaterThan(0);
  });

  it('sube y baja un escalón automáticamente, pero no dos', () => {
    const subida = new Chunk(); suelo(subida, 0, 0, 2); suelo(subida, 1, 0, 3);
    const arriba = { x: 0, y: 0, z: 2 };
    mover(arriba, subida, 4 / 60, 0, 10);
    expect(arriba.x).toBeGreaterThan(0); expect(arriba.z).toBe(3);
    const alta = new Chunk(); suelo(alta, 0, 0, 2); suelo(alta, 1, 0, 4);
    const bloqueada = { x: 0, y: 0, z: 2 };
    mover(bloqueada, alta, 4 / 60, 0, 10);
    expect(bloqueada.x).toBe(0); expect(bloqueada.z).toBe(2);
    const bajada = new Chunk(); suelo(bajada, 0, 0, 3); suelo(bajada, 1, 0, 2); suelo(bajada, 2, 0, 2);
    const abajo = { x: 0, y: 0, z: 3 };
    mover(abajo, bajada, 4 / 60, 0, 20);
    expect(abajo.z).toBe(2);
  });

  it('bloquea props sólidos y permite los decorativos sin crear otra posición', () => {
    const chunk = new Chunk(); suelo(chunk, 0, 0, 2); suelo(chunk, 1, 0, 2);
    const ficha = fichaProp.parse({ id: 'arbol', hoja: 'arbol.png', tamano: { ancho: 32, alto: 64 }, ancla: { x: 16, y: 63 }, huella: { ancho: 1, alto: 1 }, alto: 6, solido: true, tapa: true });
    const prop = { ficha, x: 1, y: 0, z: 2 };
    const pos = { x: 0, y: 0, z: 2 };
    const original = pos;
    expect(moverDirecto(chunk, tipos, [prop], pos, 4 / 60, 0)).toBe(BLOQUEO_X);
    expect(pos.x).toBe(0); expect(pos).toBe(original);
    const decorativo = { ...prop, ficha: { ...ficha, solido: false, tapa: false } };
    mover(pos, chunk, 4 / 60, 0, 30, [decorativo]);
    expect(pos.x).toBeGreaterThan(0.5);
    expect(moverDirecto(chunk, tipos, [], pos, 0, 0)).toBe(SIN_BLOQUEO);
  });
});
