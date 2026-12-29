import type { Chunk } from '../mundo/chunk';
import { direccionDesdeVector } from '../mundo/direcciones';
import { cuerpoLibre, todasLasCeldas } from '../mundo/esquiva';
import { INICIAR_CAIDA, moverDirecto } from '../mundo/movimiento-directo';
import type { PropUbicado } from '../mundo/props';
import { superficieInferior, type Posicion, type TiposBloque } from '../mundo/superficies';
import type { Control } from './control';

/** Lo que quiere hacer un personaje en un paso, venga del teclado, del mando o de una ruta. */
export interface Intencion {
  /** En ejes del mundo; de largo 1 va a toda velocidad. */
  moverX: number; moverY: number;
  saltar: boolean;
}
export const crearIntencion = (): Intencion => ({
  moverX: 0, moverY: 0,
  saltar: false,
});

export interface Terreno { chunk: Chunk; tipos: TiposBloque; props: readonly PropUbicado[] }
export interface Personaje extends Posicion {
  /** De 0 a 7, como en `direccionDesdeVector`. */
  direccion: number;
  camina: boolean;
  enSuelo: boolean; velocidadZ: number;
}

export const crearPersonaje = ({ x, y, z }: Posicion): Personaje => ({
  x, y, z, direccion: 1, camina: false,
  enSuelo: true, velocidadZ: 0,
});

const GRAVEDAD = 30, EPS = 1e-6;

/** Avanza un paso. Es determinista: con las mismas intenciones siempre termina en el mismo lugar. */
export function pasoPersonaje(terreno: Terreno, p: Personaje, intencion: Intencion, dt: number, control: Control, /** Parte de su velocidad a la que camina. */ freno = 1): void {
  if (!(dt > 0) || !Number.isFinite(dt)) throw new RangeError('Paso de tiempo inválido');
  if (!Number.isFinite(intencion.moverX) || !Number.isFinite(intencion.moverY)) throw new RangeError('Intención de movimiento inválida');
  const { chunk, tipos, props } = terreno;
  p.camina = false;
  const direccion = direccionDesdeVector(intencion.moverX, intencion.moverY);
  if (direccion >= 0) p.direccion = direccion;
  const escala = control.velocidad * freno * dt / Math.max(1, Math.hypot(intencion.moverX, intencion.moverY)), dx = intencion.moverX * escala, dy = intencion.moverY * escala;
  if (p.enSuelo && intencion.saltar && freno === 1) { soltar(p); p.velocidadZ = Math.sqrt(2 * GRAVEDAD * (control.salto + 0.4)); }
  if (!p.enSuelo) {
    volar(terreno, p, dx, dy);
    caer(terreno, p, dt);
    return;
  }
  if (direccion < 0) return;
  p.camina = true;
  if (moverDirecto(chunk, tipos, props, p, dx, dy) & INICIAR_CAIDA) soltar(p);
}

function soltar(p: Personaje): void {
  p.enSuelo = false; p.velocidadZ = 0;
}

/** En el aire cada eje se prueba por separado, así roza las paredes en vez de quedarse pegado. */
function volar({ chunk, tipos, props }: Terreno, p: Personaje, dx: number, dy: number): void {
  const altura = Math.floor(p.z + EPS);
  // Donde no hay piso abajo no se vuela: el borde del mapa también es una pared.
  const entra = (x: number, y: number): boolean => altura >= 0 && cuerpoLibre(chunk, tipos, props, x, y, altura) && todasLasCeldas(x, y, (cx, cy) => superficieInferior(chunk, tipos, cx, cy, altura, props) !== undefined);
  if (dx && entra(p.x + dx, p.y)) p.x += dx;
  if (dy && entra(p.x, p.y + dy)) p.y += dy;
}

function caer({ chunk, tipos, props }: Terreno, p: Personaje, dt: number): void {
  const antes = p.z;
  p.velocidadZ -= GRAVEDAD * dt;
  const despues = antes + p.velocidadZ * dt;
  if (p.velocidadZ > 0) {
    if (cuerpoLibre(chunk, tipos, props, p.x, p.y, Math.floor(despues + EPS))) p.z = despues; else p.velocidadZ = 0;
    return;
  }
  let piso = -Infinity;
  todasLasCeldas(p.x, p.y, (cx, cy) => { piso = Math.max(piso, superficieInferior(chunk, tipos, cx, cy, Math.floor(antes + EPS), props) ?? -Infinity); return true; });
  if (despues > piso) { p.z = despues; return; }
  p.z = piso; p.enSuelo = true; p.velocidadZ = 0;
}

/** Altura a la que se dibuja: sobre una escalera sube de a poco, aunque para las reglas ya esté arriba. */
export function alturaVisible({ chunk, tipos }: Terreno, { x, y, z, enSuelo }: Pick<Personaje, 'x' | 'y' | 'z' | 'enSuelo'>): number {
  if (!enSuelo || z < 2) return z;
  let altura = z;
  todasLasCeldas(x, y, (cx, cy) => {
    const hacia = chunk.contiene(cx, cy) ? tipos[chunk.obtener(cx, cy, z - 1)]?.direccion : undefined;
    if (!hacia) return true;
    const alLargo = hacia === 'este' ? x - cx : hacia === 'oeste' ? cx - x : hacia === 'sur' ? y - cy : cy - y, alCostado = hacia === 'este' || hacia === 'oeste' ? y - cy : x - cx;
    if (Math.abs(alCostado) < 0.5) altura = Math.min(altura, z - 2 + 2 * Math.max(0, Math.min(1, alLargo + 0.5)));
    return true;
  });
  return altura;
}
