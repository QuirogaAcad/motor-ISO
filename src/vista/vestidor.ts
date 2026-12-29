import { Rectangle, Sprite, Texture, type Container } from 'pixi.js';
import { ALTURA_CHUNK } from '../mundo/chunk';
import type { Escena } from '../mundo/mapa';
import { vestirBloque, type AccesoVestido } from '../mundo/vestido';
import type { PackCargado } from './cargar-pack';
import { MEDIO_ALTO, MEDIO_ANCHO, proyectar } from './proyeccion';

export interface Vestidor {
  /** Agrega a `destino` los dibujos de un bloque, en orden. */
  vestir(destino: Container, x: number, y: number, z: number): void;
}

/** Lleva a sprites lo que decide `vestirBloque`. */
export function crearVestidor({ pack, textura }: PackCargado, { mundo, esquina, props }: Escena): Vestidor {
  const bloques = new Map(pack.bloques.map((ficha) => [ficha.id, ficha]));
  const recortes = new Map<string, Texture>(), tintes = pack.terreno.luzPorAltura;
  const ocupadas = new Set<string>();
  for (const { ficha: { huella }, x, y, z } of props) for (let dy = 0; dy < huella.alto; dy++) for (let dx = 0; dx < huella.ancho; dx++) ocupadas.add(`${x + dx},${y + dy},${z}`);
  const bloque = (x: number, y: number, z: number): number => (z >= 0 && z < ALTURA_CHUNK && mundo.contiene(x, y) ? mundo.obtener(x, y, z) : 0);
  const acceso: AccesoVestido = {
    bloque, pared: (id) => bloques.get(id)?.pared,
    esquina,
    ocupado: (x, y, z) => ocupadas.has(`${x},${y},${z}`),
  };
  function recorte(hoja: string, x: number, y: number, ancho: number, alto: number): Texture {
    const clave = `${hoja}:${x},${y},${ancho}`;
    let parte = recortes.get(clave);
    if (!parte) { parte = new Texture({ source: textura(`terreno/${hoja}`).source, frame: new Rectangle(x, y, ancho, alto) }); recortes.set(clave, parte); }
    return parte;
  }
  return {
    vestir(destino, x, y, z) {
      const ficha = bloques.get(bloque(x, y, z)); if (!ficha) return;
      const { x: cx, y: cy } = proyectar(x, y, z + 2);
      const poner = (dibujo: Texture, px: number, py: number): void => {
        const sprite = new Sprite(dibujo); sprite.position.set(px, py);
        sprite.tint = tintes[Math.min(tintes.length - 1, z / 2)]!;
        destino.addChild(sprite);
      };
      if (!ficha.pared) { poner(textura(`terreno/${ficha.imagen}`), cx - MEDIO_ANCHO, cy - MEDIO_ALTO); return; }
      for (const pieza of vestirBloque(pack.terreno, acceso, x, y, z)) poner(recorte(pieza.hoja, pieza.x, pieza.y, pieza.ancho, pieza.alto), cx + pieza.dx, cy + pieza.dy);
    },
  };
}
