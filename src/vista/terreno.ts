import { Container } from 'pixi.js';
import type { BloqueUbicado } from '../mundo/mapa';
import { CAPAS, profundidad } from './proyeccion';
import type { Vestidor } from './vestidor';

/** Los bloques del mapa, cada uno con sus dibujos y su lugar en el orden del mundo. */
export class Terreno {
  constructor(private readonly mundo: Container, private readonly vestidor: Vestidor) {}

  registrar({ x, y, z }: Omit<BloqueUbicado, 'id'>): void {
    const bloque = new Container();
    bloque.zIndex = profundidad(x, y, z, CAPAS.terreno);
    this.vestidor.vestir(bloque, x, y, z);
    this.mundo.addChild(bloque);
  }
}
