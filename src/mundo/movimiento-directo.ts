import type { Chunk } from './chunk';
import { espacioLibre, superficieInferior, type Posicion, type TiposBloque } from './superficies';
import type { PropUbicado } from './props';

export const SIN_BLOQUEO = 0;
export const BLOQUEO_X = 1;
export const BLOQUEO_Y = 2;
export const INICIAR_CAIDA = 4;
const SUBPASO_MAXIMO = 0.25;
const EPS = 1e-9;

/** Conserva las conexiones cardinales de dos escalones, también en el regreso. */
function conectaEscalera(chunk: Chunk, tipos: TiposBloque, props: readonly PropUbicado[], x: number, y: number, desde: number, hasta: number, dx: number, dy: number): boolean {
  const anteriorX = x - dx, anteriorY = y - dy;
  if (!chunk.contiene(anteriorX, anteriorY) || superficieInferior(chunk, tipos, anteriorX, anteriorY, desde, props) !== desde) return false;
  const cruce = Math.max(desde, hasta);
  if (!espacioLibre(chunk, tipos, anteriorX, anteriorY, cruce, props)) return false;
  const direccion = dx > 0 ? 'este' : dx < 0 ? 'oeste' : dy > 0 ? 'sur' : 'norte';
  const inversa = dx > 0 ? 'oeste' : dx < 0 ? 'este' : dy > 0 ? 'norte' : 'sur';
  const inicio = tipos[chunk.obtener(anteriorX, anteriorY, desde - 1)];
  const fin = tipos[chunk.obtener(x, y, hasta - 1)];
  return hasta - desde === 2 ? inicio?.direccion === direccion || fin?.direccion === direccion
    : desde - hasta === 2 && (inicio?.direccion === inversa || fin?.direccion === inversa);
}

/** Devuelve altura, NaN si bloquea o Infinity si debe comenzar una caída sin bajar de golpe. */
function alturaAdmitida(chunk: Chunk, tipos: TiposBloque, props: readonly PropUbicado[], x: number, y: number, zActual: number, dx: number, dy: number): number {
  const minX = Math.floor(x - 1 + EPS) + 1, maxX = Math.ceil(x + 1 - EPS) - 1;
  const minY = Math.floor(y - 1 + EPS) + 1, maxY = Math.ceil(y + 1 - EPS) - 1;
  let maxima = -Infinity;
  for (let cy = minY; cy <= maxY; cy++) for (let cx = minX; cx <= maxX; cx++) {
    if (!chunk.contiene(cx, cy)) return NaN;
    const superficie = superficieInferior(chunk, tipos, cx, cy, zActual + 2, props);
    if (superficie === undefined) return NaN;
    if (superficie > zActual + 1 && !conectaEscalera(chunk, tipos, props, cx, cy, zActual, superficie, dx, dy)) return NaN;
    if (superficie > maxima) maxima = superficie;
  }
  if (maxima < zActual - 1) {
    let escalera = true;
    for (let cy = minY; cy <= maxY; cy++) for (let cx = minX; cx <= maxX; cx++) {
      if (!conectaEscalera(chunk, tipos, props, cx, cy, zActual, maxima, dx, dy)) escalera = false;
      if (!espacioLibre(chunk, tipos, cx, cy, zActual, props)) return NaN;
    }
    if (!escalera) return Infinity;
  }
  for (let cy = minY; cy <= maxY; cy++) for (let cx = minX; cx <= maxX; cx++) if (!espacioLibre(chunk, tipos, cx, cy, maxima, props)) return NaN;
  return maxima;
}

/**
 * El cuerpo ocupa una celda entera, así que por una escalera sólo entra bien alineado. Si la que tiene enfrente sube y
 * lo frena apenas un costado, devuelve cuánto correrse de lado para embocarla; 0 si no hay escalera o ya está en línea.
 */
function haciaLaEscalera(chunk: Chunk, tipos: TiposBloque, props: readonly PropUbicado[], { x, y, z }: Posicion, dx: number, dy: number, paso: number): number {
  const lado = dx ? y : x, centro = Math.round(lado), falta = centro - lado;
  if (Math.abs(falta) < EPS) return 0;
  // Al costado tiene que haber pared: si también es escalera, lo que frena es otra cosa y no se la esquiva.
  const sentido = Math.sign(dx || dy), fila = sentido > 0 ? Math.ceil((dx ? x + dx : y + dy) - EPS) : Math.floor((dx ? x + dx : y + dy) + EPS), otro = centro - Math.sign(falta);
  for (const cual of [fila - sentido, fila]) {
    const cx = dx ? cual : otro, cy = dx ? otro : cual, techo = chunk.contiene(cx, cy) ? superficieInferior(chunk, tipos, cx, cy, z + 2, props) : undefined;
    if (techo !== undefined && tipos[chunk.obtener(cx, cy, techo - 1)]?.direccion) return 0;
  }
  const altura = dx ? alturaAdmitida(chunk, tipos, props, x + dx, centro, z, Math.sign(dx), 0) : alturaAdmitida(chunk, tipos, props, centro, y + dy, z, 0, Math.sign(dy));
  return Number.isFinite(altura) && altura > z + 1 ? Math.sign(falta) * Math.min(Math.abs(falta), paso) : 0;
}

/**
 * Desplaza un actor de una celda con colisión continua, escalones de ±1 y conexiones de escalera.
 * Al abandonar el apoyo hacia un piso inferior devuelve INICIAR_CAIDA sin cambiar la altura.
 * Muta la posición recibida, reutiliza escalares sin crear listas por paso y devuelve las banderas de bloqueo.
 */
export function moverDirecto(chunk: Chunk, tipos: TiposBloque, props: readonly PropUbicado[], posicion: Posicion, dx: number, dy: number): number {
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || !Number.isFinite(posicion.x) || !Number.isFinite(posicion.y) || !Number.isFinite(posicion.z)) throw new RangeError('Movimiento directo inválido');
  if (!dx && !dy) return SIN_BLOQUEO;
  const distancia = Math.max(Math.abs(dx), Math.abs(dy));
  const pasos = Math.max(1, Math.ceil(distancia / SUBPASO_MAXIMO));
  const pasoX = dx / pasos, pasoY = dy / pasos;
  // Lo que se corre de lado también compensa el empuje contrario de una diagonal.
  const lateral = Math.abs(pasoX) + Math.abs(pasoY);
  let bloqueo = SIN_BLOQUEO;
  for (let i = 0; i < pasos; i++) {
    if (pasoX) {
      const candidatoX = posicion.x + pasoX;
      const alturaX = alturaAdmitida(chunk, tipos, props, candidatoX, posicion.y, posicion.z, Math.sign(pasoX), 0);
      if (alturaX === Infinity) { posicion.x = candidatoX; return bloqueo | INICIAR_CAIDA; }
      if (Number.isNaN(alturaX)) {
        const corrido = haciaLaEscalera(chunk, tipos, props, posicion, pasoX, 0, lateral);
        if (corrido && alturaAdmitida(chunk, tipos, props, posicion.x, posicion.y + corrido, posicion.z, 0, Math.sign(corrido)) === posicion.z) {
          posicion.y += corrido;
          const enLinea = alturaAdmitida(chunk, tipos, props, candidatoX, posicion.y, posicion.z, Math.sign(pasoX), 0);
          if (Number.isFinite(enLinea)) { posicion.x = candidatoX; posicion.z = enLinea; }
        } else bloqueo |= BLOQUEO_X;
      } else { posicion.x = candidatoX; posicion.z = alturaX; }
    }
    if (pasoY) {
      const candidatoY = posicion.y + pasoY;
      const alturaY = alturaAdmitida(chunk, tipos, props, posicion.x, candidatoY, posicion.z, 0, Math.sign(pasoY));
      if (alturaY === Infinity) { posicion.y = candidatoY; return bloqueo | INICIAR_CAIDA; }
      if (Number.isNaN(alturaY)) {
        const corrido = haciaLaEscalera(chunk, tipos, props, posicion, 0, pasoY, lateral);
        if (corrido && alturaAdmitida(chunk, tipos, props, posicion.x + corrido, posicion.y, posicion.z, Math.sign(corrido), 0) === posicion.z) {
          posicion.x += corrido;
          const enLinea = alturaAdmitida(chunk, tipos, props, posicion.x, candidatoY, posicion.z, 0, Math.sign(pasoY));
          if (Number.isFinite(enLinea)) { posicion.y = candidatoY; posicion.z = enLinea; }
        } else bloqueo |= BLOQUEO_Y;
      } else { posicion.y = candidatoY; posicion.z = alturaY; }
    }
  }
  return bloqueo;
}
