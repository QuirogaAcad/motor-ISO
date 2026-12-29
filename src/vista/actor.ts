import { Graphics, Sprite, type Container } from 'pixi.js';
import type { FichaPersonaje } from '../reglas/ficha';
import type { Personaje, Terreno } from '../reglas/personaje';
import { elegirPose, filaDe, type CuadrosPersonaje } from './dibujo-personaje';
import { crearTapa, ordenEntidad } from './orden-entidades';
import { ordenarMovil } from './orden-moviles';
import { proyectar } from './proyeccion';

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
): Actor {
  const sprite = new Sprite(cuadros.cuadro('quieto', 0, 0)), sombra = new Graphics().ellipse(0, 0, 15, 7).fill({ color: 0x14161c, alpha: 0.4 });
  mundo.addChild(sombra, sprite);
  const antes = { x: personaje.x, y: personaje.y, z: personaje.z }, visto = { ...antes }, punto = { x: 0, y: 0 };
  return {
    personaje, visto,
    recordar() { antes.x = personaje.x; antes.y = personaje.y; antes.z = personaje.z; },
    dibujar(tiempo, mezcla) {
      visto.x = antes.x + (personaje.x - antes.x) * mezcla; visto.y = antes.y + (personaje.y - antes.y) * mezcla;
      proyectar(visto.x, visto.y, visto.z, punto);
      const { nombre, cuadro } = elegirPose(personaje, ficha, tiempo), fila = filaDe(personaje.direccion), ancla = cuadros.ancla(nombre);
      sprite.texture = cuadros.cuadro(nombre, fila, cuadro);
      sprite.position.set(Math.round(punto.x) - ancla.x, Math.round(punto.y) - ancla.y);
      sprite.zIndex = ordenEntidad(visto.x, visto.y, personaje.z, crearTapa(terreno.chunk, terreno.tipos, personaje.z));
      sombra.position.set(Math.round(punto.x), Math.round(punto.y)); sombra.zIndex = sprite.zIndex - 0.001;
      ordenarMovil(mundo, sombra); ordenarMovil(mundo, sprite);
    },
  };
}
