import type { Chunk } from '../mundo/chunk';
import { direccionDesdeVector } from '../mundo/direcciones';
import { moverDirecto } from '../mundo/movimiento-directo';
import type { PropUbicado } from '../mundo/props';
import type { Posicion, TiposBloque } from '../mundo/superficies';
import type { Control } from './control';

/** Lo que quiere hacer un personaje en un paso, venga del teclado, del mando o de una ruta. */
export interface Intencion {
  /** En ejes del mundo; de largo 1 va a toda velocidad. */
  moverX: number; moverY: number;
}
export const crearIntencion = (): Intencion => ({
  moverX: 0, moverY: 0,
});

export interface Terreno { chunk: Chunk; tipos: TiposBloque; props: readonly PropUbicado[] }
export interface Personaje extends Posicion {
  /** De 0 a 7, como en `direccionDesdeVector`. */
  direccion: number;
  camina: boolean;
}

export const crearPersonaje = ({ x, y, z }: Posicion): Personaje => ({
  x, y, z, direccion: 1, camina: false,
});

/** Avanza un paso. Es determinista: con las mismas intenciones siempre termina en el mismo lugar. */
export function pasoPersonaje(terreno: Terreno, p: Personaje, intencion: Intencion, dt: number, control: Control, /** Parte de su velocidad a la que camina. */ freno = 1): void {
  if (!(dt > 0) || !Number.isFinite(dt)) throw new RangeError('Paso de tiempo inválido');
  if (!Number.isFinite(intencion.moverX) || !Number.isFinite(intencion.moverY)) throw new RangeError('Intención de movimiento inválida');
  const { chunk, tipos, props } = terreno;
  p.camina = false;
  const direccion = direccionDesdeVector(intencion.moverX, intencion.moverY);
  if (direccion >= 0) p.direccion = direccion;
  const escala = control.velocidad * freno * dt / Math.max(1, Math.hypot(intencion.moverX, intencion.moverY)), dx = intencion.moverX * escala, dy = intencion.moverY * escala;
  if (direccion < 0) return;
  p.camina = true;
  moverDirecto(chunk, tipos, props, p, dx, dy);
}
