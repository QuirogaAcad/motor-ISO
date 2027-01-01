import { Application, Container, Graphics, Sprite } from 'pixi.js';
import { crearRelojFijo, type RelojFijo } from '../entrada/reloj';
import { crearEntrada } from '../entrada/entrada';
import type { Teclas } from '../entrada/teclado';
import { crearEscena, nivelDe, type Mapa } from '../mundo/mapa';
import { tiposDe } from '../mundo/pack';
import { buscarCamino, type Transicion } from '../mundo/rutas';
import { superficieInferior } from '../mundo/superficies';
import { guiar, type Caminata } from '../reglas/caminante';
import { CONTROL } from '../reglas/control';
import { crearIntencion, crearPersonaje, golpear, pasoPersonaje, type Terreno as TerrenoReglas } from '../reglas/personaje';
import { crearActor, type Actor } from './actor';
import { crearCamara } from './camara';
import type { PackCargado } from './cargar-pack';
import { cortarPersonaje } from './dibujo-personaje';
import { crearLuces } from './luces';
import { crearOclusion, type Obstaculo } from './oclusion';
import { crearPantalla, type Pantalla } from './pantalla';
import { CAPAS, MEDIO_ALTO, MEDIO_ANCHO, profundidad, proyectar } from './proyeccion';
import { celdaEn } from './seleccion';
import { Terreno } from './terreno';
import { crearVestidor } from './vestidor';

/** Segundos que dura un paso de las reglas. */
const PASO = 1 / 60;
/** Lo más alto que se puede construir, en niveles. */
const NIVEL_MAXIMO = 6;

export interface Medidas {
  cuadros: number; reglasMs: number; vistaMs: number; dibujos: number;
  zonas: string; megas: number;
  luces: number;
}

export interface EscenaViva {
  readonly pantalla: Pantalla;
  readonly jugador: Actor;
  readonly medidas: Medidas;
  /** De 0 a 24. Con `pasa`, el día corre solo. */
  hora: number; pasa: boolean;
  /** Con `true`, un clic pone un bloque y el otro botón lo saca. */
  construir: boolean;
  /** Pone o saca el bloque de arriba de una celda. Devuelve si se pudo. */
  cambiar(x: number, y: number, pone: boolean): boolean;
  siluetas: boolean;
  destruir(): void;
}

/** Abre un mapa: lo arma, lo dibuja y lo deja andando hasta que se lo destruye. */
export async function abrirEscena(destino: HTMLElement, mapa: Mapa, arte: PackCargado, teclas?: Teclas): Promise<EscenaViva> {
  const { pack, textura } = arte, escena = crearEscena(mapa, pack), aplicacion = new Application(), fondo = Number.parseInt(pack.fondo.slice(1), 16);
  await aplicacion.init({ background: pack.fondo, antialias: false, roundPixels: true, resolution: 1, preference: 'webgl' });
  aplicacion.ticker.remove(aplicacion.render, aplicacion);
  destino.append(aplicacion.canvas);
  const mundo = new Container({ isRenderGroup: true });
  const luces = crearLuces(mundo, escena.props, fondo);
  const pantalla = crearPantalla(aplicacion.canvas, ({ ancho, alto }) => {
    aplicacion.renderer.resize(ancho, alto);
    luces.medir(ancho, alto);
  });

  const vestidor = crearVestidor(arte, escena);
  const terreno = new Terreno(mundo, aplicacion.renderer, vestidor);
  for (const bloque of escena.bloques) terreno.registrar(bloque);
  const cubo = textura(`terreno/${pack.bloques.find(({ direccion }) => !direccion)!.imagen}`), obstaculos: Obstaculo[] = [];
  const taparCon = (x: number, y: number, z: number, visible: boolean): Obstaculo => {
    const punto = proyectar(x, y, z + 2), uno = { x: punto.x - MEDIO_ANCHO, y: punto.y - MEDIO_ALTO, ancho: cubo.width, alto: cubo.height, orden: profundidad(x, y, z, CAPAS.terreno), textura: cubo, techo: z + 2, visible };
    obstaculos.push(uno); return uno;
  };
  const lugares = new Map(escena.bloques.map(({ x, y, z }) => [`${x},${y},${z}`, taparCon(x, y, z, true)]));
  // También se anotan los lugares vacíos de arriba: ahí se puede construir.
  mapa.alturas.forEach((fila, y) => { for (let x = 0; x < fila.length; x++) for (let nivel = nivelDe(mapa, x, y); nivel > 0 && nivel < NIVEL_MAXIMO; nivel++) { terreno.registrar({ x, y, z: nivel * 2 }); lugares.set(`${x},${y},${nivel * 2}`, taparCon(x, y, nivel * 2, false)); } });
  const recortables: { sprite: Sprite; x: number; y: number; ancho: number; alto: number }[] = [];
  for (const { ficha, x, y, z } of escena.props) {
    const dibujo = textura(`objetos/${ficha.hoja}`), sprite = new Sprite(dibujo), punto = proyectar(x, y, z), orden = profundidad(x + ficha.huella.ancho - 1, y + ficha.huella.alto - 1, z, CAPAS.props);
    sprite.position.set(punto.x - ficha.ancla.x, punto.y - ficha.ancla.y); sprite.zIndex = orden; mundo.addChild(sprite);
    if (ficha.tapa) obstaculos.push({ x: sprite.x, y: sprite.y, ancho: dibujo.width, alto: dibujo.height, orden, textura: dibujo, techo: z + ficha.alto, visible: true });
    recortables.push({ sprite, x: sprite.x, y: sprite.y, ancho: dibujo.width, alto: dibujo.height });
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
  const entrada = crearEntrada(destino, teclas);
  const camara = crearCamara();
  const caminar = (desde: Actor, hasta: { x: number; y: number; z: number }): Caminata | null => {
    const { personaje: p } = desde, pasos: Transicion[] | null = p.enSuelo ? buscarCamino(reglas.chunk, reglas.tipos, { x: Math.round(p.x), y: Math.round(p.y), z: p.z }, hasta, { salto: 0 }, reglas.props) : null;
    return pasos?.length ? { pasos, indice: 0 } : null;
  };
  const patrullas = mapa.patrullas.map(({ personaje, puntos }) => {
    const suya = pack.personajes.find(({ id }) => id === personaje); if (!suya) throw new Error(`El pack ${pack.id} no tiene el personaje ${personaje}`);
    const actor = crearActor(mundo, reglas, crearPersonaje(apoyar(...puntos[0]!)), suya, cortarPersonaje(arte, suya), CONTROL, null, escena.espeso);
    actores.push(actor);
    return { actor, puntos, proximo: 1, caminata: null as Caminata | null, espera: 30, intencion: crearIntencion() };
  });
  let caminata: Caminata | null = null;
  const marca = new Graphics().poly([0, -10, 20, 0, 0, 10, -20, 0]).stroke({ width: 2, color: 0xffd21f }); marca.zIndex = 999_998; marca.visible = false; mundo.addChild(marca);
  const control = new AbortController(), { signal } = control;
  window.addEventListener('wheel', ({ deltaY }) => { if (deltaY) pantalla.acercar(deltaY < 0 ? 1 : -1); }, { signal, passive: true });
  const alturaMaxima = 20, tocada = ({ clientX, clientY }: MouseEvent): { x: number; y: number; z: number } | null => {
    const { left, top, width, height } = aplicacion.canvas.getBoundingClientRect(), { ancho, alto } = pantalla.actual;
    return celdaEn(escena.mundo, (clientX - left) / width * ancho - mundo.x, (clientY - top) / height * alto - mundo.y, alturaMaxima);
  };
  aplicacion.canvas.addEventListener('contextmenu', (evento) => { evento.preventDefault(); }, { signal });
  aplicacion.canvas.addEventListener('pointerdown', (evento) => {
    if (evento.pointerType === 'touch') return;
    const celda = tocada(evento); if (!celda) return;
    if (viva.construir) { viva.cambiar(celda.x, celda.y, evento.button === 0); return; }
    caminata = caminar(jugador, celda); marca.visible = caminata !== null;
    if (caminata) { const punto = proyectar(celda.x, celda.y, celda.z); marca.position.set(punto.x, punto.y); }
  }, { signal });

  let tiempo = 0;
  const reloj: RelojFijo = crearRelojFijo();
  function paso(): void {
    for (const actor of actores) actor.recordar();
    tiempo += PASO;
    if (viva.pasa) viva.hora = (viva.hora + PASO / 5) % 24;
    const { personaje: yo } = jugador;
    entrada.leer(intencion);
    // Tocar cualquier control corta la caminata.
    if (intencion.moverX || intencion.moverY || intencion.saltar || intencion.esquivar || yo.choque.restantes) caminata = null;
    if (caminata && !guiar(yo, caminata, intencion, CONTROL, PASO)) caminata = null;
    if (!caminata) marca.visible = false;
    const golpes = yo.golpes;
    pasoPersonaje(reglas, yo, intencion, PASO, CONTROL, escena.espeso(yo.x, yo.y)?.velocidad);
    if (yo.golpes > golpes) camara.sacudir();
    for (const una of patrullas) {
      const { actor, puntos } = una, { personaje: suyo } = actor;
      // Una esquiva que lo agarra de lleno lo deja viendo estrellas.
      if (yo.esquiva.restantes > 0 && suyo.choque.restantes === 0 && Math.abs(suyo.z - yo.z) < 2 && Math.hypot(suyo.x - yo.x, suyo.y - yo.y) < 0.8) { golpear(suyo, yo.x - suyo.x, yo.y - suyo.y, CONTROL); una.caminata = null; una.espera = 60; }
      if (!una.caminata) {
        una.intencion.moverX = 0; una.intencion.moverY = 0;
        if (una.espera > 0) una.espera--;
        else { una.caminata = caminar(actor, apoyar(...puntos[una.proximo]!)); if (!una.caminata) una.proximo = (una.proximo + 1) % puntos.length; una.espera = 45; }
      } else if (!guiar(suyo, una.caminata, una.intencion, CONTROL, PASO)) { una.caminata = null; una.proximo = (una.proximo + 1) % puntos.length; }
      pasoPersonaje(reglas, suyo, una.intencion, PASO, CONTROL, 0.6 * (escena.espeso(suyo.x, suyo.y)?.velocidad ?? 1));
    }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) reloj.pausar(); else reloj.reanudar(); }, { signal });
  const medidas: Medidas = { cuadros: 0, reglasMs: 0, vistaMs: 0, dibujos: 0, zonas: '', megas: 0, luces: 0 };
  const viva: EscenaViva = {
    pantalla,
    jugador,
    medidas,
    hora: mapa.hora, pasa: false,
    siluetas: true,
    construir: false,
    cambiar(x, y, pone) {
      if (!escena.mundo.contiene(x, y) || escena.liquida(x, y) || escena.props.some((prop) => x >= prop.x && x < prop.x + prop.ficha.huella.ancho && y >= prop.y && y < prop.y + prop.ficha.huella.alto)) return false;
      // Nadie puede quedar metido adentro de un bloque ni sin piso.
      if (actores.some(({ personaje: p }) => Math.abs(p.x - x) < 1 && Math.abs(p.y - y) < 1)) return false;
      let nivel = 0; while (nivel < NIVEL_MAXIMO && escena.mundo.obtener(x, y, nivel * 2)) nivel++;
      const arriba = escena.mundo.obtener(x, y, Math.max(0, nivel - 1) * 2), z = (pone ? nivel : nivel - 1) * 2, lugar = lugares.get(`${x},${y},${z}`);
      if (!lugar || nivel === 0 || (pone ? nivel >= NIVEL_MAXIMO || reglas.tipos[arriba]?.direccion : nivel <= 1)) return false;
      const id = pone ? pack.bloques.find(({ nombre }) => nombre === (nivel + 1 >= mapa.bloques.altaDesde ? mapa.bloques.alta : mapa.bloques.base))!.id : 0;
      escena.mundo.colocar(x, y, z, id); escena.mundo.colocar(x, y, z + 1, id);
      lugar.visible = pone; terreno.rehacer(x, y);
      return true;
    },
    destruir() {
      control.abort();
      aplicacion.ticker.stop();
      entrada.destruir();
      pantalla.destruir();
      terreno.liberar();
      luces.liberar(); mundo.destroy({ children: true });
      aplicacion.destroy(true, { children: true });
    },
  };
  const pies = { x: 0, y: 0 };
  aplicacion.ticker.add(({ deltaMS }) => {
    const { ancho, alto } = pantalla.actual;
    const inicio = performance.now();
    const mezcla = reloj.avanzar(deltaMS / 1000, paso);
    const trasReglas = performance.now();
    const mostrar = viva.siluetas;
    for (const actor of actores) actor.dibujar(tiempo, mezcla);
    if (!mostrar) oclusion.ocultar();
    const { x, y, z } = jugador.visto;
    camara.seguir(x, y, z, deltaMS / 1000);
    const { x: minX, y: minY } = camara.esquina(ancho, alto);
    mundo.position.set(-minX, -minY);
    terreno.acercar(minX, minY, ancho, alto);
    for (const { sprite, x: px, y: py, ancho: suAncho, alto: suAlto } of recortables) sprite.visible = px < minX + ancho && px + suAncho > minX && py < minY + alto && py + suAlto > minY;
    proyectar(x, y, z, pies);
    luces.dibujar(aplicacion.renderer, viva.hora, pies.x, pies.y, tiempo);
    const fin = performance.now(), { zonas, total, megas } = terreno.medida;
    medidas.cuadros++; medidas.reglasMs = trasReglas - inicio; medidas.vistaMs = fin - trasReglas;
    medidas.dibujos = mundo.children.filter(({ visible }) => visible).length; medidas.zonas = `${zonas}/${total}`; medidas.megas = megas;
    medidas.luces = luces.prendidas;
  });
  return viva;
}
