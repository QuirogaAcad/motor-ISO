/**
 * Ocho direcciones lógicas en el plano del piso: 0 este, 1 sudeste, 2 sur, 3 sudoeste,
 * 4 oeste, 5 noroeste, 6 norte y 7 nordeste. El ángulo se cuantiza en sectores de 45°.
 * Devuelve -1 para un vector nulo.
 */
export function direccionDesdeVector(dx: number, dy: number): number {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) throw new RangeError('Vector de orientación inválido');
  if (!dx && !dy) return -1;
  return ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8;
}
