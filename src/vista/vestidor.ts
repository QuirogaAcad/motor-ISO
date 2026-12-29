import { Sprite, type Texture, type Container } from 'pixi.js';
import { ALTURA_CHUNK } from '../mundo/chunk';
import type { Escena } from '../mundo/mapa';
import type { PackCargado } from './cargar-pack';
import { MEDIO_ALTO, MEDIO_ANCHO, proyectar } from './proyeccion';

export interface Vestidor {
  /** Agrega a `destino` los dibujos de un bloque, en orden. */
  vestir(destino: Container, x: number, y: number, z: number): void;
}

/** Pone a cada bloque su dibujo. */
export function crearVestidor({ pack, textura }: PackCargado, { mundo }: Escena): Vestidor {
  const bloques = new Map(pack.bloques.map((ficha) => [ficha.id, ficha]));
  const bloque = (x: number, y: number, z: number): number => (z >= 0 && z < ALTURA_CHUNK && mundo.contiene(x, y) ? mundo.obtener(x, y, z) : 0);
  return {
    vestir(destino, x, y, z) {
      const ficha = bloques.get(bloque(x, y, z)); if (!ficha) return;
      const { x: cx, y: cy } = proyectar(x, y, z + 2);
      const poner = (dibujo: Texture, px: number, py: number): void => {
        const sprite = new Sprite(dibujo); sprite.position.set(px, py);
        destino.addChild(sprite);
      };
      poner(textura(`terreno/${ficha.imagen}`), cx - MEDIO_ANCHO, cy - MEDIO_ALTO);
    },
  };
}
