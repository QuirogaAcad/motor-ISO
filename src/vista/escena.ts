import { Application, Container, Sprite } from 'pixi.js';
import { crearRelojFijo, type RelojFijo } from '../entrada/reloj';
import { crearEntrada } from '../entrada/entrada';
import { crearEscena, type Mapa } from '../mundo/mapa';
import { tiposDe } from '../mundo/pack';
import { superficieInferior } from '../mundo/superficies';
import { CONTROL } from '../reglas/control';
import { crearIntencion, crearPersonaje, pasoPersonaje, type Terreno as TerrenoReglas } from '../reglas/personaje';
import { crearActor, type Actor } from './actor';
import { crearCamara } from './camara';
import type { PackCargado } from './cargar-pack';
import { cortarPersonaje } from './dibujo-personaje';
import { crearOclusion, type Obstaculo } from './oclusion';
import { crearPantalla, type Pantalla } from './pantalla';
import { CAPAS, MEDIO_ALTO, MEDIO_ANCHO, profundidad, proyectar } from './proyeccion';
import { Terreno } from './terreno';
import { crearVestidor } from './vestidor';

/** Segundos que dura un paso de las reglas. */
const PASO = 1 / 60;

export interface EscenaViva {
  readonly pantalla: Pantalla;
  readonly jugador: Actor;
  siluetas: boolean;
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
  const cubo = textura(`terreno/${pack.bloques.find(({ direccion }) => !direccion)!.imagen}`), obstaculos: Obstaculo[] = [];
  const taparCon = (x: number, y: number, z: number, visible: boolean): Obstaculo => {
    const punto = proyectar(x, y, z + 2), uno = { x: punto.x - MEDIO_ANCHO, y: punto.y - MEDIO_ALTO, ancho: cubo.width, alto: cubo.height, orden: profundidad(x, y, z, CAPAS.terreno), textura: cubo, techo: z + 2, visible };
    obstaculos.push(uno); return uno;
  };
  for (const { x, y, z } of escena.bloques) taparCon(x, y, z, true);
  for (const { ficha, x, y, z } of escena.props) {
    const dibujo = textura(`objetos/${ficha.hoja}`), sprite = new Sprite(dibujo), punto = proyectar(x, y, z), orden = profundidad(x + ficha.huella.ancho - 1, y + ficha.huella.alto - 1, z, CAPAS.props);
    sprite.position.set(punto.x - ficha.ancla.x, punto.y - ficha.ancla.y); sprite.zIndex = orden; mundo.addChild(sprite);
    if (ficha.tapa) obstaculos.push({ x: sprite.x, y: sprite.y, ancho: dibujo.width, alto: dibujo.height, orden, textura: dibujo, techo: z + ficha.alto, visible: true });
  }
  // Se ordena una sola vez: después, cada cosa que se mueve busca su lugar.
  mundo.sortableChildren = true; mundo.sortChildren(); mundo.sortableChildren = false;

  const ficha = pack.personajes[0]!, reglas: TerrenoReglas = { chunk: escena.mundo, tipos: tiposDe(pack), props: escena.obstaculos };
  const apoyar = (x: number, y: number): { x: number; y: number; z: number } => ({ x, y, z: superficieInferior(reglas.chunk, reglas.tipos, x, y, 60) ?? 2 });
  const oclusion = crearOclusion(mundo, obstaculos);
  const jugador = crearActor(mundo, reglas, crearPersonaje(apoyar(...mapa.inicio)), ficha, cortarPersonaje(arte, ficha)
    , CONTROL
    , oclusion
    , escena.espeso
  );
  const actores = [jugador], intencion = crearIntencion();
  const entrada = crearEntrada();
  const camara = crearCamara();
  const control = new AbortController(), { signal } = control;
  window.addEventListener('wheel', ({ deltaY }) => { if (deltaY) pantalla.acercar(deltaY < 0 ? 1 : -1); }, { signal, passive: true });

  let tiempo = 0;
  const reloj: RelojFijo = crearRelojFijo();
  function paso(): void {
    for (const actor of actores) actor.recordar();
    tiempo += PASO;
    const { personaje: yo } = jugador;
    entrada.leer(intencion);
    const golpes = yo.golpes;
    pasoPersonaje(reglas, yo, intencion, PASO, CONTROL, escena.espeso(yo.x, yo.y)?.velocidad);
    if (yo.golpes > golpes) camara.sacudir();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) reloj.pausar(); else reloj.reanudar(); }, { signal });
  const viva: EscenaViva = {
    pantalla,
    jugador,
    siluetas: true,
    destruir() {
      control.abort();
      aplicacion.ticker.stop();
      entrada.destruir();
      pantalla.destruir();
      aplicacion.destroy(true, { children: true });
    },
  };
  aplicacion.ticker.add(({ deltaMS }) => {
    const { ancho, alto } = pantalla.actual;
    const mezcla = reloj.avanzar(deltaMS / 1000, paso);
    const mostrar = viva.siluetas;
    for (const actor of actores) actor.dibujar(tiempo, mezcla);
    if (!mostrar) oclusion.ocultar();
    const { x, y, z } = jugador.visto;
    camara.seguir(x, y, z, deltaMS / 1000);
    const { x: minX, y: minY } = camara.esquina(ancho, alto);
    mundo.position.set(-minX, -minY);
  });
  return viva;
}
