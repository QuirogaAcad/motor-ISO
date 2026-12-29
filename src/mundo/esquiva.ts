import type { Chunk } from './chunk';
import type { PropUbicado } from './props';
import { espacioLibre, superficieInferior, type Posicion, type TiposBloque } from './superficies';

const EPS = 1e-9;
const MUESTRA = 0.125;
/** Con menos recorrido que esto por delante no llega a ser un golpe. */
const RESTO_CHOQUE = 0.2;

/** Recorre las celdas que toca un cuerpo de una celda parado en (x, y), hasta que una no cumpla. */
export function todasLasCeldas(x: number, y: number, cumple: (cx: number, cy: number) => boolean): boolean {
  const minX = Math.floor(x - 1 + EPS) + 1, maxX = Math.ceil(x + 1 - EPS) - 1, minY = Math.floor(y - 1 + EPS) + 1, maxY = Math.ceil(y + 1 - EPS) - 1;
  for (let cy = minY; cy <= maxY; cy++) for (let cx = minX; cx <= maxX; cx++) if (!cumple(cx, cy)) return false;
  return true;
}

/** Si el cuerpo entero, que mide una celda, entra ahí. */
export const cuerpoLibre = (chunk: Chunk, tipos: TiposBloque, props: readonly PropUbicado[], x: number, y: number, z: number): boolean =>
  todasLasCeldas(x, y, (cx, cy) => chunk.contiene(cx, cy) && espacioLibre(chunk, tipos, cx, cy, z, props));

export interface PlanEsquiva { x: number; y: number; /** Algo sólido la cortó antes de tiempo. */ choca: boolean }

/**
 * Hasta dónde llega una esquiva recta de `alcance` celdas. Respeta lo sólido, cruza huecos de hasta `huecoMaximo`
 * celdas si hay piso del otro lado y, si no puede cruzar, termina en el último punto apoyado.
 */
export function planificarEsquiva(chunk: Chunk, tipos: TiposBloque, props: readonly PropUbicado[], { x: ox, y: oy, z }: Posicion, dirX: number, dirY: number, alcance: number, huecoMaximo: number): PlanEsquiva {
  const magnitud = Math.hypot(dirX, dirY);
  if (!Number.isFinite(magnitud) || !(alcance > 0) || !Number.isInteger(huecoMaximo) || huecoMaximo < 0) throw new RangeError('Parámetros de esquiva inválidos');
  const plan: PlanEsquiva = { x: ox, y: oy, choca: false };
  if (!magnitud) return plan;
  const pasos = Math.max(1, Math.ceil(alcance / MUESTRA)), pasoX = dirX / magnitud * alcance / pasos, pasoY = dirY / magnitud * alcance / pasos;
  const pisa = (cx: number, cy: number): boolean => chunk.contiene(cx, cy) && superficieInferior(chunk, tipos, cx, cy, z, props) === z;
  let huecos = 0, enHueco = '';
  for (let i = 1; i <= pasos; i++) {
    const x = ox + pasoX * i, y = oy + pasoY * i;
    if (!cuerpoLibre(chunk, tipos, props, x, y, z)) { plan.choca = !enHueco && (pasos - i + 1) / pasos * alcance > RESTO_CHOQUE; break; }
    const cx = Math.round(x), cy = Math.round(y);
    if (pisa(cx, cy)) { enHueco = ''; huecos = 0; if (todasLasCeldas(x, y, pisa)) { plan.x = x; plan.y = y; } continue; }
    if (enHueco !== `${cx},${cy}`) { enHueco = `${cx},${cy}`; huecos++; }
    if (huecos > huecoMaximo) break;
  }
  return plan;
}
