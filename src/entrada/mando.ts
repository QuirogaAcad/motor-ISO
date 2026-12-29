import type { Pedido } from './teclado';

export interface MandoCrudo { axes: readonly number[]; buttons: readonly { pressed?: boolean; value?: number }[] }
/** Botones ya apretados en el paso anterior: una acción sale una sola vez por apretada. */
export interface EstadoMando { saltar: boolean; esquivar: boolean }

/** Botones del mapa estándar: A salta; B, X y los gatillos de arriba esquivan. */
const SALTAR = [0], ESQUIVAR = [1, 2, 4, 5], CRUZ = { arriba: 12, abajo: 13, izquierda: 14, derecha: 15 };

/** Saca la zona muerta y reparte lo que queda entre 0 y 1, sin cambiar la dirección. */
export function sinZonaMuerta(x: number, y: number, zona: number): { x: number; y: number } {
  if (!(zona >= 0 && zona < 1)) throw new RangeError('Zona muerta inválida');
  const magnitud = Math.hypot(x, y);
  if (!(magnitud > zona)) return { x: 0, y: 0 };
  const escala = Math.min(1, (magnitud - zona) / (1 - zona)) / magnitud;
  return { x: x * escala, y: y * escala };
}

/** Suma lo que pide el mando a lo que ya pidió el teclado. */
export function leerMando({ axes, buttons }: MandoCrudo, estado: EstadoMando, pedido: Pedido, zona = 0.2): void {
  const apretado = (i: number): boolean => { const boton = buttons[i]; return Boolean(boton && (boton.pressed || (boton.value ?? 0) > 0.5)); };
  const palanca = sinZonaMuerta(axes[0] ?? 0, axes[1] ?? 0, zona);
  const x = palanca.x || Number(apretado(CRUZ.derecha)) - Number(apretado(CRUZ.izquierda)), y = palanca.y || Number(apretado(CRUZ.abajo)) - Number(apretado(CRUZ.arriba));
  if (x || y) { pedido.x = x; pedido.y = y; }
  const saltar = SALTAR.some(apretado), esquivar = ESQUIVAR.some(apretado);
  pedido.saltar ||= saltar && !estado.saltar; pedido.esquivar ||= esquivar && !estado.esquivar;
  estado.saltar = saltar; estado.esquivar = esquivar;
}

export const mandoEnchufado = (): MandoCrudo | null => navigator.getGamepads?.().find((mando) => mando?.connected) ?? null;
