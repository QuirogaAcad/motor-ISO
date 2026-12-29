import { readFileSync } from 'node:fs';
import { esquemaMapa, type Mapa } from '../src/mundo/mapa';
import { esquemaPack } from '../src/mundo/pack';

export const pack = esquemaPack.parse(JSON.parse(readFileSync('public/packs/pruebas/pack.json', 'utf8')));
export const leerMapa = (id: string): Mapa => esquemaMapa.parse(JSON.parse(readFileSync(`mapas/${id}.json`, 'utf8')));
/** Un mapa chico armado a mano: una cifra por celda, su altura en bloques. */
export const mapaDe = (alturas: string[], mas: object = {}): Mapa => esquemaMapa.parse({ id: 'prueba', nombre: 'Prueba', prueba: 'Prueba.', bloques: { base: 'panel', alta: 'franjas', altaDesde: 3 }, alturas, inicio: [0, 0], ...mas });
