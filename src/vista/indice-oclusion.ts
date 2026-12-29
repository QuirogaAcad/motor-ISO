/** Índice espacial construido al cargar; las consultas no crean arreglos. */
export class IndiceOclusion {
  private readonly columnas = new Map<number, Map<number, number[]>>();
  private readonly marcas: Uint32Array;
  private sello = 0;

  constructor(cantidad: number, private readonly tamano: number) {
    if (!Number.isInteger(cantidad) || cantidad < 0 || !Number.isFinite(tamano) || tamano <= 0) throw new RangeError('Capacidad o tamaño inválidos');
    this.marcas = new Uint32Array(cantidad);
  }

  agregar(id: number, x: number, y: number, ancho: number, alto: number): void {
    if (!Number.isInteger(id) || id < 0 || id >= this.marcas.length || !Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(ancho) || !Number.isFinite(alto) || ancho <= 0 || alto <= 0) throw new RangeError('Obstáculo inválido');
    const inicioX = Math.floor(x / this.tamano), finX = Math.floor((x + ancho) / this.tamano);
    const inicioY = Math.floor(y / this.tamano), finY = Math.floor((y + alto) / this.tamano);
    for (let cx = inicioX; cx <= finX; cx++) for (let cy = inicioY; cy <= finY; cy++) {
      let columna = this.columnas.get(cx);
      if (!columna) { columna = new Map(); this.columnas.set(cx, columna); }
      let celda = columna.get(cy);
      if (!celda) { celda = []; columna.set(cy, celda); }
      celda.push(id);
    }
  }

  consultar(x: number, y: number, ancho: number, alto: number, salida: Uint32Array): number {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(ancho) || !Number.isFinite(alto) || ancho <= 0 || alto <= 0) throw new RangeError('Consulta inválida');
    this.sello = (this.sello + 1) >>> 0;
    if (this.sello === 0) { this.marcas.fill(0); this.sello = 1; }
    let cantidad = 0;
    const inicioX = Math.floor(x / this.tamano), finX = Math.floor((x + ancho) / this.tamano);
    const inicioY = Math.floor(y / this.tamano), finY = Math.floor((y + alto) / this.tamano);
    for (let cx = inicioX; cx <= finX; cx++) for (let cy = inicioY; cy <= finY; cy++) {
      const celda = this.columnas.get(cx)?.get(cy);
      if (!celda) continue;
      for (let i = 0; i < celda.length; i++) {
        const id = celda[i]!;
        if (this.marcas[id] === this.sello) continue;
        if (cantidad >= salida.length) throw new RangeError('Capacidad de consulta de oclusión excedida');
        this.marcas[id] = this.sello;
        salida[cantidad++] = id;
      }
    }
    return cantidad;
  }
}
