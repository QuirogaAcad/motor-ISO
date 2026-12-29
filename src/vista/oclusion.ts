import { Graphics, GraphicsContext, Sprite, type Container, type Texture } from 'pixi.js';
import { IndiceOclusion } from './indice-oclusion';

/** Algo que puede esconder a un personaje: un bloque o un objeto alto. */
export interface Obstaculo { x: number; y: number; ancho: number; alto: number; orden: number; textura: Texture; /** Altura de su parte de arriba: a quien está más alto no lo tapa. */ techo: number; visible: boolean }

/** Cuántos obstáculos pueden tapar a la vez y lado de la grilla con la que se buscan. */
const CAPACIDAD = 64, LADO_GRILLA = 128;
export const COLOR_SILUETA = 0x5ce1ff;

/** Convierte la parte opaca de una textura en una figura para recortar, una sola vez. */
function crearMascara(textura: Texture): GraphicsContext {
  const { frame, source } = textura, lienzo = document.createElement('canvas');
  lienzo.width = frame.width; lienzo.height = frame.height;
  const contexto = lienzo.getContext('2d', { willReadFrequently: true })!;
  contexto.drawImage(source.resource as CanvasImageSource, frame.x, frame.y, frame.width, frame.height, 0, 0, frame.width, frame.height);
  const { data } = contexto.getImageData(0, 0, frame.width, frame.height), figura = new GraphicsContext();
  for (let y = 0; y < frame.height; y++) for (let x = 0; x < frame.width; x++) {
    const inicio = x;
    while (x < frame.width && data[(y * frame.width + x) * 4 + 3]! > 127) x++;
    if (x > inicio) figura.rect(inicio, y, x - inicio, 1);
  }
  return figura.fill(0xffffff);
}

export interface Oclusion { /** Muestra la silueta del personaje en las partes tapadas. */ actualizar(sprite: Sprite, silueta: Texture, altura: number): number; ocultar(): void }

/** La silueta se recorta con la forma de cada obstáculo que queda adelante. Sólo mira los cercanos. */
export function crearOclusion(mundo: Container, obstaculos: readonly Obstaculo[]): Oclusion {
  const indice = new IndiceOclusion(obstaculos.length, LADO_GRILLA), candidatos = new Uint32Array(obstaculos.length), mascaras = new Map<Texture, GraphicsContext>();
  obstaculos.forEach(({ x, y, ancho, alto }, i) => { indice.agregar(i, x, y, ancho, alto); });
  const reservas = Array.from({ length: Math.min(CAPACIDAD, obstaculos.length) }, () => {
    const mascara = new Graphics(), silueta = new Sprite();
    mascara.zIndex = 999_999; silueta.zIndex = 1_000_000; silueta.tint = COLOR_SILUETA; silueta.visible = false;
    mundo.addChild(mascara, silueta); silueta.setMask({ mask: mascara });
    return { mascara, silueta };
  });
  let anteriores = 0;
  const cortar = (cantidad: number): void => { for (let i = cantidad; i < anteriores; i++) reservas[i]!.silueta.visible = false; anteriores = cantidad; };
  return {
    ocultar() { cortar(0); },
    actualizar(sprite, textura, altura) {
      let cantidad = 0;
      const { x, y, width, height, zIndex } = sprite, posibles = indice.consultar(x, y, width, height, candidatos);
      for (let i = 0; i < posibles && cantidad < reservas.length; i++) {
        const obstaculo = obstaculos[candidatos[i]!]!;
        if (!obstaculo.visible || obstaculo.techo <= altura || obstaculo.orden <= zIndex || x >= obstaculo.x + obstaculo.ancho || x + width <= obstaculo.x || y >= obstaculo.y + obstaculo.alto || y + height <= obstaculo.y) continue;
        const { mascara, silueta } = reservas[cantidad++]!;
        let figura = mascaras.get(obstaculo.textura);
        if (!figura) { figura = crearMascara(obstaculo.textura); mascaras.set(obstaculo.textura, figura); }
        if (mascara.context !== figura) mascara.context = figura;
        mascara.position.set(obstaculo.x, obstaculo.y);
        silueta.texture = textura; silueta.position.set(x, y); silueta.visible = true;
      }
      cortar(cantidad);
      return cantidad;
    },
  };
}
