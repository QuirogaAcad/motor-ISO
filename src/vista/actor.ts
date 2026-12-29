import { Graphics, Sprite, type Container } from 'pixi.js';
import type { Escena } from '../mundo/mapa';
import { superficieInferior } from '../mundo/superficies';
import type { Control } from '../reglas/control';
import type { FichaPersonaje } from '../reglas/ficha';
import { alturaVisible, type Personaje, type Terreno } from '../reglas/personaje';
import { elegirPose, filaDe, type CuadrosPersonaje } from './dibujo-personaje';
import type { Oclusion } from './oclusion';
import { crearTapa, ordenEntidad } from './orden-entidades';
import { ordenarMovil } from './orden-moviles';
import { CAPAS, profundidad, proyectar } from './proyeccion';
import { Texture, Rectangle } from 'pixi.js';

/** Cuánto se acerca por cuadro la altura dibujada a la de las reglas. */
const SUAVIDAD = 0.35;
/** Hasta dónde se hunde en un líquido espeso, en píxeles. */
const HONDO = 9;

export interface Actor {
  readonly personaje: Personaje;
  /** Guarda dónde estaba, para dibujarlo entre un paso y el siguiente. Va antes de cada paso. */
  recordar(): void;
  /** `mezcla`: cuánto pasó desde el último paso, de 0 a 1. */
  dibujar(tiempo: number, mezcla: number): void;
  /** Lugar en el que se ve. */
  readonly visto: { x: number; y: number; z: number };
}

/** Un personaje en pantalla: su dibujo, su sombra y lo que lo rodea. */
export function crearActor(mundo: Container, terreno: Terreno, personaje: Personaje, ficha: FichaPersonaje, cuadros: CuadrosPersonaje
  , control: Control
  , oclusion: Oclusion | null
  , espeso: Escena['espeso']
): Actor {
  const sprite = new Sprite(cuadros.cuadro('quieto', 0, 0)), sombra = new Graphics().ellipse(0, 0, 15, 7).fill({ color: 0x14161c, alpha: 0.4 });
  mundo.addChild(sombra, sprite);
  const antes = { x: personaje.x, y: personaje.y, z: personaje.z }, visto = { ...antes }, punto = { x: 0, y: 0 };
  let suave = personaje.z;
  /** Estrellas que giran sobre la cabeza después de un golpe. */
  const estrellas = Array.from({ length: 3 }, () => { const una = new Graphics().rect(-1, -3, 2, 6).rect(-3, -1, 6, 2).fill(0xffd21f); una.visible = false; mundo.addChild(una); return una; });
  const onda = new Graphics().ellipse(0, 0, 15, 7).stroke({ width: 2, color: 0xffffff }), corte = new Texture({ source: Texture.EMPTY.source, frame: new Rectangle(0, 0, 1, 1), dynamic: true });
  onda.visible = false; mundo.addChild(onda);
  let hundido = 0;
  return {
    personaje, visto,
    recordar() { antes.x = personaje.x; antes.y = personaje.y; antes.z = personaje.z; },
    dibujar(tiempo, mezcla) {
      visto.x = antes.x + (personaje.x - antes.x) * mezcla; visto.y = antes.y + (personaje.y - antes.y) * mezcla;
      const altura = personaje.enSuelo ? alturaVisible(terreno, { x: visto.x, y: visto.y, z: personaje.z, enSuelo: true }) : antes.z + (personaje.z - antes.z) * mezcla;
      suave = personaje.enSuelo ? suave + (altura - suave) * SUAVIDAD : altura;
      if (Math.abs(suave - altura) < 0.02) suave = altura;
      visto.z = suave;
      proyectar(visto.x, visto.y, visto.z, punto);
      const { nombre, cuadro } = elegirPose(personaje, ficha, tiempo, { esquiva: control.pasosEsquiva, choque: control.pasosChoque }), fila = filaDe(personaje.direccion), ancla = cuadros.ancla(nombre);
      sprite.texture = cuadros.cuadro(nombre, fila, cuadro);
      sprite.position.set(Math.round(punto.x) - ancla.x, Math.round(punto.y) - ancla.y);
      sprite.zIndex = ordenEntidad(visto.x, visto.y, personaje.z, crearTapa(terreno.chunk, terreno.tipos, personaje.z));
      const liquido = personaje.enSuelo ? espeso(visto.x, visto.y) : undefined;
      hundido += Math.sign((liquido ? HONDO : 0) - hundido);
      onda.visible = hundido > 0;
      if (hundido > 0) {
        // Se dibuja más abajo y sin lo que quedó bajo la superficie.
        const { source, frame } = sprite.texture;
        corte.source = source; corte.frame.x = frame.x; corte.frame.y = frame.y; corte.frame.width = frame.width; corte.frame.height = ancla.y - hundido + 2; corte.orig.width = corte.frame.width; corte.orig.height = corte.frame.height;
        corte.updateUvs(); corte.update(); sprite.texture = corte; sprite.y += hundido;
        if (liquido) onda.tint = liquido.onda;
        const abre = personaje.camina ? tiempo * 1.6 % 1 : 0.15;
        onda.position.set(Math.round(punto.x), Math.round(punto.y)); onda.scale.set(0.85 + abre * 0.5); onda.alpha = (1 - abre) * hundido / HONDO; onda.zIndex = sprite.zIndex + 0.001;
        ordenarMovil(mundo, onda);
      }
      const cx = Math.round(visto.x), cy = Math.round(visto.y), piso = personaje.enSuelo ? visto.z : superficieInferior(terreno.chunk, terreno.tipos, cx, cy, Math.floor(personaje.z + 0.01), terreno.props);
      sombra.visible = piso !== undefined;
      if (piso !== undefined) {
        proyectar(visto.x, visto.y, piso, punto); sombra.position.set(Math.round(punto.x), Math.round(punto.y));
        sombra.zIndex = personaje.enSuelo ? sprite.zIndex - 0.001 : profundidad(cx, cy, piso, CAPAS.sombra);
        // Más arriba, más chica.
        sombra.scale.set(Math.max(0.5, 1 - (visto.z - piso) * 0.08));
      }
      if (hundido > 0) sombra.visible = false;
      ordenarMovil(mundo, sombra); ordenarMovil(mundo, sprite);
      const mareado = personaje.choque.restantes > 0; proyectar(visto.x, visto.y, visto.z, punto);
      estrellas.forEach((una, i) => {
        una.visible = mareado; if (!mareado) return;
        const giro = tiempo * 7 + i * Math.PI * 2 / 3; una.position.set(Math.round(punto.x + Math.cos(giro) * 16), Math.round(punto.y - 66 + Math.sin(giro) * 6)); una.zIndex = sprite.zIndex + 0.002; ordenarMovil(mundo, una);
      });
      if (hundido > 0) oclusion?.ocultar(); else oclusion?.actualizar(sprite, cuadros.silueta(nombre, fila, cuadro), personaje.z);
    },
  };
}
