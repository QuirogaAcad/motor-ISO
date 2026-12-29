export const ANCHO_CHUNK = 32;
export const ALTURA_CHUNK = 64;

export class Chunk {
  private readonly bloques = new Uint16Array(ANCHO_CHUNK * ANCHO_CHUNK * ALTURA_CHUNK);

  contiene(x: number, y: number): boolean {
    return Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < ANCHO_CHUNK && y < ANCHO_CHUNK;
  }

  private indice(x: number, y: number, z: number): number {
    if (!Number.isInteger(x) || !Number.isInteger(y) || !Number.isInteger(z) || x < 0 || y < 0 || z < 0 || x >= ANCHO_CHUNK || y >= ANCHO_CHUNK || z >= ALTURA_CHUNK) {
      throw new RangeError(`Posición fuera del chunk: ${x}, ${y}, ${z}`);
    }
    return (z * ANCHO_CHUNK + y) * ANCHO_CHUNK + x;
  }

  obtener(x: number, y: number, z: number): number {
    return this.bloques[this.indice(x, y, z)] ?? 0;
  }

  colocar(x: number, y: number, z: number, id: number): void {
    if (!Number.isInteger(id) || id < 0 || id > 65535) throw new RangeError(`Id de bloque inválido: ${id}`);
    this.bloques[this.indice(x, y, z)] = id;
  }

}
