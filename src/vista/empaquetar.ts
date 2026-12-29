export interface PiezaAtlas { id: number; ancho: number; alto: number }
export interface UbicacionAtlas extends PiezaAtlas { pagina: number; x: number; y: number }
interface Fila { y: number; alto: number; usado: number }
interface Pagina { altoUsado: number; filas: Fila[] }

/** Ancho y alto que ocupan de verdad las piezas de cada página: reservar el límite entero desperdicia memoria gráfica. */
export function medidasPaginas(ubicaciones: readonly UbicacionAtlas[]): { ancho: number; alto: number }[] {
  const medidas: { ancho: number; alto: number }[] = [];
  for (const { pagina, x, y, ancho, alto } of ubicaciones) {
    const medida = medidas[pagina] ??= { ancho: 0, alto: 0 };
    medida.ancho = Math.max(medida.ancho, x + ancho); medida.alto = Math.max(medida.alto, y + alto);
  }
  return medidas;
}

/** Empaqueta al cargar, conservando el id original para reconstruir el orden de profundidad. */
export function empaquetar(piezas: readonly PiezaAtlas[], limite: number): UbicacionAtlas[] {
  if (!Number.isInteger(limite) || limite <= 0) throw new RangeError('Límite de atlas inválido');
  const ids = new Set<number>();
  for (const pieza of piezas) {
    if (!Number.isSafeInteger(pieza.id) || ids.has(pieza.id) || !Number.isInteger(pieza.ancho) || !Number.isInteger(pieza.alto) || pieza.ancho <= 0 || pieza.alto <= 0 || pieza.ancho > limite || pieza.alto > limite) throw new RangeError('Pieza de atlas inválida');
    ids.add(pieza.id);
  }
  const ordenadas = [...piezas].sort((a, b) => b.alto - a.alto || b.ancho - a.ancho || a.id - b.id);
  const paginas: Pagina[] = [], ubicaciones: UbicacionAtlas[] = [];
  for (const pieza of ordenadas) {
    let paginaElegida = -1, filaElegida = -1, huecoMenor = Infinity;
    for (let i = 0; i < paginas.length; i++) for (let j = 0; j < paginas[i]!.filas.length; j++) {
      const fila = paginas[i]!.filas[j]!;
      const hueco = limite - fila.usado - pieza.ancho;
      if (fila.alto >= pieza.alto && hueco >= 0 && hueco < huecoMenor) { paginaElegida = i; filaElegida = j; huecoMenor = hueco; }
    }
    if (paginaElegida < 0) {
      paginaElegida = paginas.findIndex((pagina) => pagina.altoUsado + pieza.alto <= limite);
      if (paginaElegida < 0) { paginaElegida = paginas.length; paginas.push({ altoUsado: 0, filas: [] }); }
      const pagina = paginas[paginaElegida]!;
      filaElegida = pagina.filas.length;
      pagina.filas.push({ y: pagina.altoUsado, alto: pieza.alto, usado: 0 });
      pagina.altoUsado += pieza.alto;
    }
    const fila = paginas[paginaElegida]!.filas[filaElegida]!;
    ubicaciones.push({ ...pieza, pagina: paginaElegida, x: fila.usado, y: fila.y });
    fila.usado += pieza.ancho;
  }
  return ubicaciones.sort((a, b) => a.id - b.id);
}
