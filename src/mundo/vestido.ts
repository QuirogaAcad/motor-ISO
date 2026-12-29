import type { FichaTerreno } from './pack';

/** Recorte de una hoja y su lugar respecto del centro del techo del bloque. */
export interface PiezaVestido { hoja: string; x: number; y: number; ancho: number; alto: number; dx: number; dy: number }
export interface AccesoVestido {
  /** Id del bloque que ocupa la celda, o 0. */
  bloque(x: number, y: number, z: number): number;
  /** Material de pared; `undefined` si el bloque trae su propio dibujo entero, como la escalera. */
  pared(id: number): string | undefined;
  esquina(x: number, y: number): string | undefined;
  ocupado(x: number, y: number, z: number): boolean;
}

const LADO = 4;
const mod = (valor: number, base: number): number => ((valor % base) + base) % base;

/** Azar fijo por celda, 0…1: el mismo mundo siempre se viste igual. */
export function azarCelda(x: number, y: number, sal: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(sal, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  h = Math.imul(h ^ (h >>> 16), 2246822519);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

/** Piezas que visten un bloque, en orden de dibujo. Vacío si el bloque trae su propio dibujo. */
export function vestirBloque(terreno: FichaTerreno, acceso: AccesoVestido, x: number, y: number, z: number): PiezaVestido[] {
  const material = acceso.pared(acceso.bloque(x, y, z)), hojaPared = material === undefined ? undefined : terreno.paredes[material];
  if (!hojaPared) return [];
  const piezas: PiezaVestido[] = [];
  const poner = (hoja: string, sx: number, sy: number, ancho: number, alto: number, dx: number, dy: number): void => { piezas.push({ hoja, x: sx, y: sy, ancho, alto, dx, dy }); };
  const hay = (cx: number, cy: number, cz: number): boolean => acceso.bloque(cx, cy, cz) !== 0;
  /** Una escalera ocupa el lugar, pero deja ver la pared de al lado. */
  const cubre = (cx: number, cy: number, cz: number): boolean => { const id = acceso.bloque(cx, cy, cz); return id !== 0 && acceso.pared(id) !== undefined; };
  const kx = mod(x, LADO), ky = mod(y, LADO), kDer = mod(-y, LADO), nivel = mod(z / 2, 2);
  const abiertaIzq = !cubre(x, y + 1, z), abiertaDer = !cubre(x + 1, y, z);
  if (abiertaIzq) poner(hojaPared, kx * 32, nivel * 48, 32, 48, -32, 0);
  if (abiertaDer) poner(hojaPared, kDer * 32, 96 + nivel * 48, 32, 48, 0, 0);
  if (hay(x, y, z + 2)) return piezas;

  const techo = z + 2;
  poner(terreno.piso, kx * 64, ky * 32, 64, 32, -32, -16);
  const [arriba, derecha, abajo, izquierda] = [acceso.esquina(x, y), acceso.esquina(x + 1, y), acceso.esquina(x + 1, y + 1), acceso.esquina(x, y + 1)];
  let pintadas = 0;
  for (const [id, { hoja }] of Object.entries(terreno.pisos)) {
    const indice = Number(arriba === id) | Number(derecha === id) << 1 | Number(abajo === id) << 2 | Number(izquierda === id) << 3;
    if (indice === 0) continue;
    pintadas |= indice;
    poner(hoja, indice * 64, (ky * LADO + kx) * 32, 64, 32, -32, -16);
  }
  const sombraAncha = cubre(x - 1, y, techo), sombraFina = cubre(x, y - 1, techo);
  if (sombraAncha) poner(terreno.sombra, 0, 0, 64, 32, -32, -16);
  if (sombraFina) poner(terreno.sombra, 64, 0, 64, 32, -32, -16);
  if (!hay(x - 1, y, z)) poner(terreno.cresta, ky * 32, 0, 32, 24, -32, -24);
  if (!hay(x, y - 1, z)) poner(terreno.cresta, kx * 32, 24, 32, 24, 0, -24);

  const { detalles } = terreno, junto = sombraAncha || sombraFina, suerte = junto || abiertaIzq || abiertaDer ? detalles.enBorde : detalles.enCampo;
  if (pintadas === 0 && !acceso.ocupado(x, y, techo) && azarCelda(x, y, 1) < suerte) {
    const grupo = detalles.grupos[Math.floor(azarCelda(Math.floor(x / 4), Math.floor(y / 4), 2) * detalles.grupos.length)]!, opciones = junto ? detalles.juntoAPared : grupo;
    const cual = opciones[Math.floor(azarCelda(x, y, 3) * opciones.length)]!;
    poner(detalles.hoja, cual * 32, 0, 32, 24, -16 + Math.floor(azarCelda(x, y, 4) * 17) - 8, -12 + Math.floor(azarCelda(x, y, 5) * 7) - 3);
  }
  if (abiertaIzq) poner(terreno.borde, kx * 32, 0, 32, 38, -32, -6);
  if (abiertaDer) poner(terreno.borde, kDer * 32, 38, 32, 38, 0, -6);
  return piezas;
}
