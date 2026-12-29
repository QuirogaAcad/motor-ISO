import { Rectangle, Texture } from 'pixi.js';
import { marcoDe, type FichaPersonaje, type NombreAnimacion } from '../reglas/ficha';
import type { Personaje } from '../reglas/personaje';
import type { PackCargado } from './cargar-pack';

const FILAS = 8;

/**
 * Fila de la hoja para una dirección del mundo. La proyección gira el mundo 45°: el sudeste baja derecho por la
 * pantalla y usa la fila 0, de frente; las demás siguen en el sentido del reloj.
 */
export const filaDe = (direccion: number): number => (direccion + 7) % FILAS;

/** Qué animación y qué cuadro toca según lo que está haciendo. */
export function elegirPose(p: Personaje, { animaciones }: FichaPersonaje, tiempo: number): { nombre: NombreAnimacion; cuadro: number } {
  if (!p.enSuelo && animaciones.saltar) return { nombre: 'saltar', cuadro: Math.min(animaciones.saltar.cuadros - 1, p.velocidadZ > 9 ? 0 : p.velocidadZ > 3 ? 1 : p.velocidadZ > -5 ? 2 : 3) };
  const nombre = p.camina ? 'caminar' : 'quieto', { fps, cuadros } = animaciones[nombre];
  return { nombre, cuadro: Math.floor(tiempo * fps) % cuadros };
}

export interface CuadrosPersonaje {
  cuadro(nombre: NombreAnimacion, fila: number, cual: number): Texture;
  ancla(nombre: NombreAnimacion): { x: number; y: number };
}

/** Corta las hojas de un personaje una sola vez. */
export function cortarPersonaje({ textura }: PackCargado, ficha: FichaPersonaje): CuadrosPersonaje {
  const hojas = new Map(Object.entries(ficha.animaciones).map(([nombre, animacion]) => {
    const { ancho, alto, ancla } = marcoDe(ficha, animacion), hoja = textura(`personajes/${ficha.id}/${animacion.hoja}`);
    if (hoja.width !== ancho * animacion.cuadros || hoja.height !== alto * FILAS) throw new Error(`La hoja ${animacion.hoja} de ${ficha.id} tendría que medir ${ancho * animacion.cuadros}×${alto * FILAS}`);
    const cortar = (cual: Texture): Texture[] => Array.from({ length: FILAS * animacion.cuadros }, (_, i) => new Texture({ source: cual.source, frame: new Rectangle(i % animacion.cuadros * ancho, Math.floor(i / animacion.cuadros) * alto, ancho, alto) }));
    return [nombre as NombreAnimacion, { cuadros: animacion.cuadros, ancla, dibujos: cortar(hoja) }];
  }));
  const de = (nombre: NombreAnimacion) => hojas.get(nombre)!;
  return {
    cuadro: (nombre, fila, cual) => de(nombre).dibujos[fila * de(nombre).cuadros + cual]!,
    ancla: (nombre) => de(nombre).ancla,
  };
}
