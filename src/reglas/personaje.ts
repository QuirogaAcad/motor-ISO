import type { Chunk } from '../mundo/chunk';
import { direccionDesdeVector } from '../mundo/direcciones';
import { cuerpoLibre, planificarEsquiva, todasLasCeldas } from '../mundo/esquiva';
import { INICIAR_CAIDA, moverDirecto } from '../mundo/movimiento-directo';
import type { PropUbicado } from '../mundo/props';
import { superficieInferior, type Posicion, type TiposBloque } from '../mundo/superficies';
import type { Control } from './control';

/** Lo que quiere hacer un personaje en un paso, venga del teclado, del mando o de una ruta. */
export interface Intencion {
  /** En ejes del mundo; de largo 1 va a toda velocidad. */
  moverX: number; moverY: number;
  saltar: boolean;
  esquivar: boolean;
}
export const crearIntencion = (): Intencion => ({
  moverX: 0, moverY: 0,
  saltar: false,
  esquivar: false,
});

export interface Terreno { chunk: Chunk; tipos: TiposBloque; props: readonly PropUbicado[] }
export interface Personaje extends Posicion {
  /** De 0 a 7, como en `direccionDesdeVector`. */
  direccion: number;
  camina: boolean;
  enSuelo: boolean; velocidadZ: number;
  /** Altura desde la que empezó a caer. */
  desde: number;
  esquiva: { restantes: number; pasoX: number; pasoY: number; choca: boolean };
  choque: { restantes: number; /** Hacia dónde rebota. */ rebotaX: number; rebotaY: number };
  /** Cuántos golpes lleva. */
  golpes: number;
}

export const crearPersonaje = ({ x, y, z }: Posicion): Personaje => ({
  x, y, z, direccion: 1, camina: false,
  enSuelo: true, velocidadZ: 0,
  desde: z, esquiva: { restantes: 0, pasoX: 0, pasoY: 0, choca: false }, choque: { restantes: 0, rebotaX: 0, rebotaY: 0 }, golpes: 0,
});

const GRAVEDAD = 30, EPS = 1e-6;
/** En los primeros pasos del golpe, cuánto se corre para atrás. */
const PASOS_REBOTE = 10, REBOTE = 0.05;

/** Lo deja aturdido y rebotando hacia el lado contrario. */
export function golpear(p: Personaje, haciaX: number, haciaY: number, control: Control): void {
  const magnitud = Math.hypot(haciaX, haciaY) || 1;
  p.esquiva.restantes = 0; p.golpes++;
  p.choque.restantes = control.pasosChoque; p.choque.rebotaX = -haciaX / magnitud * REBOTE; p.choque.rebotaY = -haciaY / magnitud * REBOTE;
}

function esquivar({ chunk, tipos, props }: Terreno, p: Personaje, { moverX, moverY }: Intencion, control: Control): void {
  // Sin una dirección elegida va hacia donde mira.
  const angulo = p.direccion * Math.PI / 4, quieto = !moverX && !moverY, dx = quieto ? Math.cos(angulo) : moverX, dy = quieto ? Math.sin(angulo) : moverY;
  const { x, y, choca } = planificarEsquiva(chunk, tipos, props, p, dx, dy, control.alcanceEsquiva, control.huecoEsquiva);
  const recorrido = Math.hypot(x - p.x, y - p.y), magnitud = Math.hypot(dx, dy);
  // Contra una pared el recorrido es más corto, pero a la misma velocidad.
  p.esquiva.restantes = Math.max(1, Math.round(control.pasosEsquiva * recorrido / control.alcanceEsquiva));
  p.esquiva.pasoX = (x - p.x) / p.esquiva.restantes; p.esquiva.pasoY = (y - p.y) / p.esquiva.restantes; p.esquiva.choca = choca;
  p.choque.rebotaX = dx / magnitud; p.choque.rebotaY = dy / magnitud;
}

/** Avanza un paso. Es determinista: con las mismas intenciones siempre termina en el mismo lugar. */
export function pasoPersonaje(terreno: Terreno, p: Personaje, intencion: Intencion, dt: number, control: Control, /** Parte de su velocidad a la que camina. */ freno = 1): void {
  if (!(dt > 0) || !Number.isFinite(dt)) throw new RangeError('Paso de tiempo inválido');
  if (!Number.isFinite(intencion.moverX) || !Number.isFinite(intencion.moverY)) throw new RangeError('Intención de movimiento inválida');
  const { chunk, tipos, props } = terreno;
  p.camina = false;
  if (p.choque.restantes > 0) {
    if (p.enSuelo && p.choque.restantes > control.pasosChoque - PASOS_REBOTE && moverDirecto(chunk, tipos, props, p, p.choque.rebotaX, p.choque.rebotaY) & INICIAR_CAIDA) soltar(p);
    p.choque.restantes--;
    if (!p.enSuelo) caer(terreno, p, dt, control);
    return;
  }
  if (p.enSuelo && p.esquiva.restantes === 0 && intencion.esquivar) esquivar(terreno, p, intencion, control);
  if (p.esquiva.restantes > 0) {
    const { esquiva, choque } = p, direccion = direccionDesdeVector(choque.rebotaX, choque.rebotaY);
    if (direccion >= 0) p.direccion = direccion;
    // Si el terreno cambió en el medio, lo planeado ya no vale.
    if (cuerpoLibre(chunk, tipos, props, p.x + esquiva.pasoX, p.y + esquiva.pasoY, p.z)) { p.x += esquiva.pasoX; p.y += esquiva.pasoY; esquiva.restantes--; } else { esquiva.restantes = 0; esquiva.choca = true; }
    if (esquiva.restantes === 0 && esquiva.choca) golpear(p, choque.rebotaX, choque.rebotaY, control);
    return;
  }
  const direccion = direccionDesdeVector(intencion.moverX, intencion.moverY);
  if (direccion >= 0) p.direccion = direccion;
  const escala = control.velocidad * freno * dt / Math.max(1, Math.hypot(intencion.moverX, intencion.moverY)), dx = intencion.moverX * escala, dy = intencion.moverY * escala;
  if (p.enSuelo && intencion.saltar && freno === 1) { soltar(p); p.velocidadZ = Math.sqrt(2 * GRAVEDAD * (control.salto + 0.4)); }
  if (!p.enSuelo) {
    volar(terreno, p, dx, dy);
    caer(terreno, p, dt, control);
    return;
  }
  if (direccion < 0) return;
  p.camina = true;
  if (moverDirecto(chunk, tipos, props, p, dx, dy) & INICIAR_CAIDA) soltar(p);
}

function soltar(p: Personaje): void {
  p.enSuelo = false; p.velocidadZ = 0;
  p.desde = p.z;
}

/** En el aire cada eje se prueba por separado, así roza las paredes en vez de quedarse pegado. */
function volar({ chunk, tipos, props }: Terreno, p: Personaje, dx: number, dy: number): void {
  const altura = Math.floor(p.z + EPS);
  // Donde no hay piso abajo no se vuela: el borde del mapa también es una pared.
  const entra = (x: number, y: number): boolean => altura >= 0 && cuerpoLibre(chunk, tipos, props, x, y, altura) && todasLasCeldas(x, y, (cx, cy) => superficieInferior(chunk, tipos, cx, cy, altura, props) !== undefined);
  if (dx && entra(p.x + dx, p.y)) p.x += dx;
  if (dy && entra(p.x, p.y + dy)) p.y += dy;
}

function caer({ chunk, tipos, props }: Terreno, p: Personaje, dt: number, control: Control): void {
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
  if (p.desde - piso > control.caidaSegura) { const angulo = p.direccion * Math.PI / 4; golpear(p, Math.cos(angulo), Math.sin(angulo), control); }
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
