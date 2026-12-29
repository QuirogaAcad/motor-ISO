import { type Chunk } from './chunk';
import type { PropUbicado } from './props';
import { espacioLibre, superficies, type Direccion, type Posicion, type TiposBloque } from './superficies';

export interface Limites { /** Cuántas alturas puede subir o bajar de un salto; 0 para quien sólo camina. */ salto: number }
export interface Transicion { origen: Posicion; destino: Posicion; tipo: 'caminar' | 'escalera' | 'salto'; costo: number }

const DIRECCIONES: readonly { dx: number; dy: number; nombre: Direccion; inversa: Direccion }[] = [
  { dx: 1, dy: 0, nombre: 'este', inversa: 'oeste' },
  { dx: -1, dy: 0, nombre: 'oeste', inversa: 'este' },
  { dx: 0, dy: 1, nombre: 'sur', inversa: 'norte' },
  { dx: 0, dy: -1, nombre: 'norte', inversa: 'sur' },
];
const SIN_PROPS: readonly PropUbicado[] = [];
const clave = ({ x, y, z }: Posicion): string => `${x},${y},${z}`;

/** Pasos posibles desde una celda. `pisos` permite reutilizar las superficies de cada columna ya calculadas. */
export function transiciones(chunk: Chunk, tipos: TiposBloque, origen: Posicion, limites: Limites, props: readonly PropUbicado[] = SIN_PROPS, pisos: (x: number, y: number) => readonly number[] = (x, y) => superficies(chunk, tipos, x, y, props)): Transicion[] {
  if (!pisos(origen.x, origen.y).includes(origen.z)) return [];
  const resultado: Transicion[] = [];
  for (const { dx, dy, nombre, inversa } of DIRECCIONES) {
    const x = origen.x + dx, y = origen.y + dy;
    for (const z of pisos(x, y)) {
      const diferencia = z - origen.z, cruce = Math.max(z, origen.z);
      if (!espacioLibre(chunk, tipos, origen.x, origen.y, cruce, props) || !espacioLibre(chunk, tipos, x, y, cruce, props)) continue;
      const destino = { x, y, z }, inicio = tipos[chunk.obtener(origen.x, origen.y, origen.z - 1)], fin = tipos[chunk.obtener(x, y, z - 1)];
      const escalera = (diferencia === 2 && (fin?.direccion === nombre || inicio?.direccion === nombre))
        || (diferencia === -2 && (inicio?.direccion === inversa || fin?.direccion === inversa));
      if (Math.abs(diferencia) <= 1) resultado.push({ origen, destino, tipo: 'caminar', costo: 1 });
      else if (escalera) resultado.push({ origen, destino, tipo: 'escalera', costo: 1.5 });
      else if (Math.abs(diferencia) <= limites.salto) resultado.push({ origen, destino, tipo: 'salto', costo: 2 });
    }
  }
  return resultado;
}

interface Nodo { posicion: Posicion; total: number; orden: number }

/** Montículo binario: saca siempre el nodo de menor costo estimado; a igual costo, el que entró primero. */
class Abiertos {
  private readonly nodos: Nodo[] = [];
  private entrados = 0;
  get vacio(): boolean { return this.nodos.length === 0; }
  private menor(a: number, b: number): boolean { const p = this.nodos[a]!, q = this.nodos[b]!; return p.total < q.total || (p.total === q.total && p.orden < q.orden); }
  private cambiar(a: number, b: number): void { const nodo = this.nodos[a]!; this.nodos[a] = this.nodos[b]!; this.nodos[b] = nodo; }
  agregar(posicion: Posicion, total: number): void {
    this.nodos.push({ posicion, total, orden: this.entrados++ });
    for (let i = this.nodos.length - 1; i > 0;) { const padre = (i - 1) >> 1; if (!this.menor(i, padre)) break; this.cambiar(i, padre); i = padre; }
  }
  sacar(): Posicion {
    const primero = this.nodos[0]!, ultimo = this.nodos.pop()!;
    if (this.nodos.length) {
      this.nodos[0] = ultimo;
      for (let i = 0; ;) {
        const izquierda = i * 2 + 1, derecha = izquierda + 1; let mejor = i;
        if (izquierda < this.nodos.length && this.menor(izquierda, mejor)) mejor = izquierda;
        if (derecha < this.nodos.length && this.menor(derecha, mejor)) mejor = derecha;
        if (mejor === i) break;
        this.cambiar(i, mejor); i = mejor;
      }
    }
    return primero.posicion;
  }
}

/** A* sobre celdas y alturas. Devuelve los pasos del inicio al fin, o `null` si no se llega. */
export function buscarCamino(chunk: Chunk, tipos: TiposBloque, inicio: Posicion, fin: Posicion, limites: Limites, props: readonly PropUbicado[] = SIN_PROPS): Transicion[] | null {
  const guardadas = new Map<string, readonly number[]>();
  const pisos = (x: number, y: number): readonly number[] => {
    const cual = `${x},${y}`; let lista = guardadas.get(cual);
    if (!lista) { lista = superficies(chunk, tipos, x, y, props); guardadas.set(cual, lista); }
    return lista;
  };
  if (!pisos(inicio.x, inicio.y).includes(inicio.z) || !pisos(fin.x, fin.y).includes(fin.z)) return null;
  const heuristica = ({ x, y }: Posicion): number => Math.abs(x - fin.x) + Math.abs(y - fin.y), meta = clave(fin);
  const distancias = new Map([[clave(inicio), 0]]), anteriores = new Map<string, Transicion>(), cerrados = new Set<string>(), abiertos = new Abiertos();
  abiertos.agregar(inicio, heuristica(inicio));
  while (!abiertos.vacio) {
    const actual = abiertos.sacar(), id = clave(actual);
    if (id === meta) {
      const ruta: Transicion[] = [];
      for (let paso = anteriores.get(id); paso; paso = anteriores.get(clave(paso.origen))) ruta.push(paso);
      return ruta.reverse();
    }
    if (cerrados.has(id)) continue;
    cerrados.add(id);
    for (const paso of transiciones(chunk, tipos, actual, limites, props, pisos)) {
      const destino = clave(paso.destino), costo = distancias.get(id)! + paso.costo;
      if (costo < (distancias.get(destino) ?? Infinity)) { distancias.set(destino, costo); anteriores.set(destino, paso); abiertos.agregar(paso.destino, costo + heuristica(paso.destino)); }
    }
  }
  return null;
}
