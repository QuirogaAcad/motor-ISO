import { ANCHO_CHUNK, Chunk } from './chunk';

/** Adaptador de coordenadas globales a chunks cargados. */
export class MundoChunks extends Chunk {
  private readonly columnas = new Map<number, Map<number, Chunk>>();

  agregar(x: number, y: number, chunk: Chunk): void {
    if (!Number.isInteger(x) || !Number.isInteger(y)) throw new RangeError('Coordenadas de chunk inválidas');
    let columna = this.columnas.get(x);
    if (!columna) { columna = new Map(); this.columnas.set(x, columna); }
    if (columna.has(y)) throw new Error('El chunk ya está cargado');
    columna.set(y, chunk);
  }

  override contiene(x: number, y: number): boolean {
    if (!Number.isInteger(x) || !Number.isInteger(y)) return false;
    const cx = Math.floor(x / ANCHO_CHUNK), cy = Math.floor(y / ANCHO_CHUNK);
    return this.columnas.get(cx)?.has(cy) ?? false;
  }

  private localizar(x: number, y: number): Chunk {
    if (!Number.isInteger(x) || !Number.isInteger(y)) throw new RangeError('Coordenadas de mundo inválidas');
    const cx = Math.floor(x / ANCHO_CHUNK), cy = Math.floor(y / ANCHO_CHUNK);
    const chunk = this.columnas.get(cx)?.get(cy);
    if (!chunk) throw new RangeError('El chunk no está cargado');
    return chunk;
  }

  override obtener(x: number, y: number, z: number): number {
    const chunk = this.localizar(x, y);
    return chunk.obtener(x - Math.floor(x / ANCHO_CHUNK) * ANCHO_CHUNK, y - Math.floor(y / ANCHO_CHUNK) * ANCHO_CHUNK, z);
  }

  override colocar(x: number, y: number, z: number, id: number): void {
    const chunk = this.localizar(x, y);
    chunk.colocar(x - Math.floor(x / ANCHO_CHUNK) * ANCHO_CHUNK, y - Math.floor(y / ANCHO_CHUNK) * ANCHO_CHUNK, z, id);
  }
}
