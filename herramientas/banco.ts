import { readFile } from 'node:fs/promises';
import { crearEscena, esquemaMapa } from '../src/mundo/mapa';
import { esquemaPack, tiposDe } from '../src/mundo/pack';
import { buscarCamino } from '../src/mundo/rutas';
import { CONTROL } from '../src/reglas/control';
import { crearIntencion, crearPersonaje, pasoPersonaje } from '../src/reglas/personaje';

/** Mide las reglas sin dibujar nada, en el mapa más grande. Un paso de juego dura 16,7 ms. */
const leer = async (ruta: string): Promise<unknown> => JSON.parse(await readFile(ruta, 'utf8')) as unknown;
const pack = esquemaPack.parse(await leer('public/packs/pruebas/pack.json')), mapa = esquemaMapa.parse(await leer('mapas/pista-grande.json'));
const medir = (que: string, veces: number, cosa: (i: number) => void): void => {
  for (let i = 0; i < Math.min(veces, 200); i++) cosa(i);
  const tiempos = Array.from({ length: veces }, (_, i) => { const antes = performance.now(); cosa(i); return performance.now() - antes; }).sort((a, b) => a - b);
  console.log(`${que.padEnd(34)} mediana ${tiempos[veces >> 1]!.toFixed(3)} ms · p99 ${tiempos[Math.floor(veces * 0.99)]!.toFixed(3)} ms`);
};
medir('Armar el mapa (96×96)', 20, () => { crearEscena(mapa, pack); });
const escena = crearEscena(mapa, pack), terreno = { chunk: escena.mundo, tipos: tiposDe(pack), props: escena.obstaculos }, [x, y] = mapa.inicio;
const actores = Array.from({ length: 100 }, () => crearPersonaje({ x, y, z: 2 })), intencion = crearIntencion();
medir('Un paso con 100 personajes', 3000, (i) => { actores.forEach((actor, j) => { intencion.moverX = Math.cos(j + i / 90); intencion.moverY = Math.sin(j + i / 70); intencion.saltar = (i + j) % 120 === 0; intencion.esquivar = (i + j) % 200 === 0; pasoPersonaje(terreno, actor, intencion, 1 / 60, CONTROL); }); });
const [desde, hasta] = mapa.patrullas[0]!.puntos;
medir('Buscar un camino', 100, () => { if (!buscarCamino(terreno.chunk, terreno.tipos, { x: desde![0], y: desde![1], z: 2 }, { x: hasta![0], y: hasta![1], z: 2 }, { salto: 0 }, terreno.props)) throw new Error('La patrulla no llega'); });
