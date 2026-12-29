type Color = readonly [number, number, number];
interface PuntoLuz { hora: number; /** Tono de lo claro del dibujo y de lo oscuro. */ luces: Color; sombras: Color; saturacion: number }

const color = (texto: string): Color => [1, 3, 5].map((i) => parseInt(texto.slice(i, i + 2), 16) / 255) as unknown as Color;
const punto = (hora: number, luces: string, sombras = luces, saturacion = 1): PuntoLuz => ({ hora, luces: color(luces), sombras: color(sombras), saturacion });

/** La luz de cada hora. Entre dos puntos se mezcla de a poco; después del último vuelve al primero. */
const LUZ: readonly PuntoLuz[] = [
  punto(0, '#7f92d8', '#30387a', 0.75), punto(4.5, '#7f92d8', '#30387a', 0.75), punto(6, '#f6c6c0', '#8078ac', 0.95), punto(7.5, '#ffffff'),
  punto(17, '#ffffff'), punto(18.7, '#ffcf96', '#a884ac', 1.1), punto(20.5, '#7f92d8', '#30387a', 0.75),
];

export interface Ambiente { luces: Float32Array; sombras: Float32Array; saturacion: number; /** De 0, pleno día, a 1, plena noche. */ oscuridad: number }
export const crearAmbiente = (): Ambiente => ({ luces: new Float32Array([1, 1, 1]), sombras: new Float32Array([1, 1, 1]), saturacion: 1, oscuridad: 0 });

/** Luz de una hora, de 0 a 24. Escribe en `salida`. */
export function luzDe(hora: number, salida: Ambiente): Ambiente {
  if (!Number.isFinite(hora)) throw new RangeError('Hora inválida');
  const cuando = ((hora % 24) + 24) % 24;
  let i = LUZ.length - 1;
  while (i > 0 && LUZ[i]!.hora > cuando) i--;
  const desde = LUZ[i]!, hasta = LUZ[(i + 1) % LUZ.length]!, tramo = (hasta.hora - desde.hora + 24) % 24, t = (cuando - desde.hora) / tramo;
  for (let canal = 0; canal < 3; canal++) {
    salida.luces[canal] = desde.luces[canal]! + (hasta.luces[canal]! - desde.luces[canal]!) * t;
    salida.sombras[canal] = desde.sombras[canal]! + (hasta.sombras[canal]! - desde.sombras[canal]!) * t;
  }
  salida.saturacion = desde.saturacion + (hasta.saturacion - desde.saturacion) * t;
  const claridad = 0.2126 * salida.luces[0]! + 0.7152 * salida.luces[1]! + 0.0722 * salida.luces[2]!, noche = 0.2126 * LUZ[0]!.luces[0] + 0.7152 * LUZ[0]!.luces[1] + 0.0722 * LUZ[0]!.luces[2];
  salida.oscuridad = Math.max(0, Math.min(1, (1 - claridad) / (1 - noche)));
  return salida;
}
