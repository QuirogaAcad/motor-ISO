import { ALTURA_CHUNK, Chunk } from './chunk';
import { propSolido, type PropUbicado } from './props';

export type Direccion = 'norte' | 'sur' | 'este' | 'oeste';
export interface TipoBloque { solido: boolean; direccion?: Direccion }
export type TiposBloque = Readonly<Record<number, TipoBloque>>;
export interface Posicion { x: number; y: number; z: number }

const SIN_PROPS: readonly PropUbicado[] = [];
const solido = (chunk: Chunk, tipos: TiposBloque, x: number, y: number, z: number): boolean =>
  z >= 0 && z < ALTURA_CHUNK && Boolean(tipos[chunk.obtener(x, y, z)]?.solido);

export function espacioLibre(chunk: Chunk, tipos: TiposBloque, x: number, y: number, z: number, props: readonly PropUbicado[] = SIN_PROPS): boolean {
  if (z < 0 || z + 2 >= ALTURA_CHUNK) return false;
  for (let altura = z; altura <= z + 2; altura++) if (solido(chunk, tipos, x, y, altura) || propSolido(props, x, y, altura)) return false;
  return true;
}

export function superficies(chunk: Chunk, tipos: TiposBloque, x: number, y: number, props: readonly PropUbicado[] = SIN_PROPS): number[] {
  if (!chunk.contiene(x, y)) return [];
  const resultado: number[] = [];
  for (let z = 1; z < ALTURA_CHUNK - 2; z++) {
    if (solido(chunk, tipos, x, y, z - 1) && espacioLibre(chunk, tipos, x, y, z, props)) resultado.push(z);
  }
  return resultado;
}

/** Busca el suelo más alto no superior al límite, sin crear una lista por cuadro. */
export function superficieInferior(chunk: Chunk, tipos: TiposBloque, x: number, y: number, limite: number, props: readonly PropUbicado[] = SIN_PROPS): number | undefined {
  if (!chunk.contiene(x, y) || !Number.isFinite(limite)) return undefined;
  for (let z = Math.min(ALTURA_CHUNK - 3, Math.floor(limite)); z >= 1; z--) {
    if (solido(chunk, tipos, x, y, z - 1) && espacioLibre(chunk, tipos, x, y, z, props)) return z;
  }
  return undefined;
}
