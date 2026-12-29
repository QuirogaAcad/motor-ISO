import { Application, Container, Sprite } from 'pixi.js';
import { crearEscena, type Mapa } from '../mundo/mapa';
import type { PackCargado } from './cargar-pack';
import { crearPantalla, type Pantalla } from './pantalla';
import { CAPAS, profundidad, proyectar } from './proyeccion';
import { Terreno } from './terreno';
import { crearVestidor } from './vestidor';

export interface EscenaViva {
  readonly pantalla: Pantalla;
  destruir(): void;
}

/** Abre un mapa: lo arma, lo dibuja y lo deja andando hasta que se lo destruye. */
export async function abrirEscena(destino: HTMLElement, mapa: Mapa, arte: PackCargado): Promise<EscenaViva> {
  const { pack, textura } = arte, escena = crearEscena(mapa, pack), aplicacion = new Application();
  await aplicacion.init({ background: pack.fondo, antialias: false, roundPixels: true, resolution: 1, preference: 'webgl' });
  destino.append(aplicacion.canvas);
  const mundo = new Container({ isRenderGroup: true });
  aplicacion.stage.addChild(mundo);
  const pantalla = crearPantalla(aplicacion.canvas, ({ ancho, alto }) => {
    aplicacion.renderer.resize(ancho, alto);
  });

  const vestidor = crearVestidor(arte, escena);
  const terreno = new Terreno(mundo, vestidor);
  for (const bloque of escena.bloques) terreno.registrar(bloque);
  for (const { ficha, x, y, z } of escena.props) {
    const dibujo = textura(`objetos/${ficha.hoja}`), sprite = new Sprite(dibujo), punto = proyectar(x, y, z), orden = profundidad(x + ficha.huella.ancho - 1, y + ficha.huella.alto - 1, z, CAPAS.props);
    sprite.position.set(punto.x - ficha.ancla.x, punto.y - ficha.ancla.y); sprite.zIndex = orden; mundo.addChild(sprite);
  }
  // Se ordena una sola vez: después, cada cosa que se mueve busca su lugar.
  mundo.sortableChildren = true; mundo.sortChildren(); mundo.sortableChildren = false;

  const viva: EscenaViva = {
    pantalla,
    destruir() {
      aplicacion.ticker.stop();
      pantalla.destruir();
      aplicacion.destroy(true, { children: true });
    },
  };
  aplicacion.ticker.add(() => {
    const { ancho, alto } = pantalla.actual;
    const centro = proyectar(mapa.alturas[0]!.length / 2, mapa.alturas.length / 2, 2);
    mundo.position.set(Math.round(ancho / 2 - centro.x), Math.round(alto / 2 - centro.y));
  });
  return viva;
}
