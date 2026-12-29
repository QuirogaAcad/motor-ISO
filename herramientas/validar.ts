import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { PNG } from 'pngjs';
import { crearEscena, esquemaMapa } from '../src/mundo/mapa';
import { esquemaPack, hojasTerreno } from '../src/mundo/pack';
import { marcoDe } from '../src/reglas/ficha';

/** Revisa todos los packs y mapas: que no falte ninguna hoja, que midan lo que tienen que medir y que los mapas se puedan armar. */
const errores: string[] = [], RAIZ = 'public/packs';
const medir = async (ruta: string, ancho: number, alto: number): Promise<void> => {
  try {
    const png = PNG.sync.read(await readFile(ruta));
    if (png.width !== ancho || png.height !== alto) errores.push(`${ruta} mide ${png.width}×${png.height} y tendría que medir ${ancho}×${alto}`);
    for (let i = 3; i < png.data.length; i += 4) if (png.data[i] !== 0 && png.data[i] !== 255) { errores.push(`${ruta} tiene píxeles medio transparentes`); break; }
  } catch { errores.push(`No se pudo leer ${ruta}`); }
};

const packs = await Promise.all((await readdir(RAIZ)).map(async (id) => {
  const pack = esquemaPack.parse(JSON.parse(await readFile(path.join(RAIZ, id, 'pack.json'), 'utf8'))), medidas = new Map<string, [number, number]>();
  if (pack.id !== id) errores.push(`El pack de la carpeta ${id} se llama ${pack.id}`);
  for (const { imagen } of pack.bloques) medidas.set(imagen, [64, 64]);
  const { terreno } = pack;
  medidas.set(terreno.piso, [256, 128]).set(terreno.borde, [128, 76]).set(terreno.cresta, [128, 48]).set(terreno.sombra, [128, 32]).set(terreno.detalles.hoja, [256, 24]);
  for (const hoja of Object.values(terreno.paredes)) medidas.set(hoja, [128, 192]);
  for (const { hoja } of Object.values(terreno.pisos)) medidas.set(hoja, [1024, 512]);
  await Promise.all(hojasTerreno(pack).map((hoja) => medir(path.join(RAIZ, id, 'terreno', hoja), ...medidas.get(hoja)!)));
  await Promise.all(pack.objetos.map(({ hoja, tamano }) => medir(path.join(RAIZ, id, 'objetos', hoja), tamano.ancho, tamano.alto)));
  await Promise.all(pack.personajes.flatMap((ficha) => Object.values(ficha.animaciones).map((animacion) => { const { ancho, alto } = marcoDe(ficha, animacion); return medir(path.join(RAIZ, id, 'personajes', ficha.id, animacion.hoja), ancho * animacion.cuadros, alto * 8); })));
  return pack;
}));
const mapas = await readdir('mapas');
for (const archivo of mapas) {
  try {
    const mapa = esquemaMapa.parse(JSON.parse(await readFile(path.join('mapas', archivo), 'utf8')));
    if (`${mapa.id}.json` !== archivo) errores.push(`El mapa de ${archivo} se llama ${mapa.id}`);
    for (const pack of packs) crearEscena(mapa, pack);
  } catch (error) { errores.push(`${archivo}: ${error instanceof Error ? error.message : String(error)}`); }
}
for (const error of errores) console.error(`Error: ${error}`);
if (errores.length) process.exitCode = 1; else console.log(`Todo en orden: ${packs.length} pack y ${mapas.length} mapas.`);
