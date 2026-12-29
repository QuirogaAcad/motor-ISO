import { Container, RenderTexture, Sprite, type Renderer, type Texture } from 'pixi.js';
import type { PropUbicado } from '../mundo/props';
import { crearAmbiente, luzDe } from '../reglas/dia';
import { crearTexturaHalo } from './halo';
import { COLOR_SILUETA } from './oclusion';
import { proyectar } from './proyeccion';
import { crearPasadaColor, type PasadaColor } from './sombreador';

/** Desde cuánta oscuridad se prende una lámpara. Cada una tiene su momento, para que no prendan todas juntas. */
const PRENDE = 0.3, VARIA = 0.35;
/** Claridad propia de quien se maneja: de noche siempre hay que ver dónde está. */
const RESPLANDOR = { radio: 60, color: 0x3a4058 };

export interface Luces {
  /** Dibuja el mundo con la luz de una hora. (x, y) son los pies del personaje, ya proyectados. */
  dibujar(renderer: Renderer, hora: number, x: number, y: number, tiempo: number): void;
  medir(ancho: number, alto: number): void;
  readonly prendidas: number;
  liberar(): void;
}

/** De día dibuja el mundo directo. De noche lo pasa por una textura, lo tiñe y le suma los halos. */
export function crearLuces(mundo: Container, props: readonly PropUbicado[], fondo: number): Luces {
  const raiz = new Container(), halos = new Container(), ambiente = crearAmbiente(), texturas = new Map<string, Texture>();
  raiz.addChild(halos);
  const crearHalo = (radio: number, color: number | string): Sprite => {
    let textura = texturas.get(String(radio)); if (!textura) { textura = crearTexturaHalo(radio, 0.7); texturas.set(String(radio), textura); }
    const sprite = new Sprite(textura); sprite.anchor.set(0.5); sprite.tint = color; sprite.blendMode = 'add'; halos.addChild(sprite);
    return sprite;
  };
  const lamparas = props.flatMap(({ ficha: { luz, ancla }, x, y, z }, i) => {
    if (!luz) return [];
    const pies = proyectar(x, y, z), sprite = crearHalo(luz.radio, luz.color); sprite.position.set(pies.x - ancla.x + luz.x, pies.y - ancla.y + luz.y);
    return [{ sprite, prende: PRENDE + (i * 0.618 % 1) * VARIA }];
  });
  const propio = crearHalo(RESPLANDOR.radio, RESPLANDOR.color);
  const color = [16, 8, 0].map((corre) => (fondo >> corre & 255) / 255), silueta = [16, 8, 0].map((corre) => (COLOR_SILUETA >> corre & 255) / 255);
  let ancho = 1, alto = 1, noche: { imagen: RenderTexture; halos: RenderTexture; pasada: PasadaColor } | null = null;
  function soltar(): void { noche?.pasada.destruir(); noche?.imagen.destroy(true); noche?.halos.destroy(true); noche = null; }
  function preparar(): NonNullable<typeof noche> {
    if (noche) return noche;
    const crear = (): RenderTexture => { const una = RenderTexture.create({ width: ancho, height: alto, resolution: 1, antialias: false }); una.source.scaleMode = 'nearest'; return una; };
    const imagen = crear(), luz = crear();
    noche = { imagen, halos: luz, pasada: crearPasadaColor(ancho, alto, imagen, luz, silueta) };
    return noche;
  }
  return {
    get prendidas() { return lamparas.filter(({ sprite }) => sprite.visible).length; },
    medir(nuevoAncho, nuevoAlto) { ancho = nuevoAncho; alto = nuevoAlto; soltar(); },
    dibujar(renderer, hora, x, y, tiempo) {
      const { oscuridad } = luzDe(hora, ambiente);
      lamparas.forEach(({ sprite, prende }, i) => { sprite.visible = oscuridad > prende; sprite.alpha = 0.95 + 0.05 * Math.sin(tiempo * 9 + i * 2.1); });
      if (oscuridad < 0.004) { renderer.render({ container: mundo, clear: true, clearColor: [color[0]!, color[1]!, color[2]!, 1] }); return; }
      const { imagen, halos: luz, pasada } = preparar();
      propio.position.set(Math.round(x), Math.round(y) - 24); propio.alpha = oscuridad;
      halos.position.copyFrom(mundo.position);
      renderer.render({ container: mundo, target: imagen, clear: true, clearColor: [color[0]!, color[1]!, color[2]!, 1] });
      renderer.render({ container: raiz, target: luz, clear: true, clearColor: [0, 0, 0, 1] });
      pasada.actualizar(ambiente);
      renderer.render({ container: pasada.malla, clear: true });
    },
    liberar() { soltar(); raiz.destroy({ children: true }); for (const una of texturas.values()) una.destroy(true); },
  };
}
