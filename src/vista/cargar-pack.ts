import { Assets, Texture } from 'pixi.js';
import { esquemaPack, hojasTerreno, type Pack } from '../mundo/pack';

export interface PackCargado { pack: Pack; /** Dibujo de una ruta dentro del pack, como `terreno/bloque.png`. */ textura(ruta: string): Texture }

/** Trae `packs/<id>/pack.json` y todas las hojas que nombra. */
export async function cargarPack(id: string, base = `${import.meta.env.BASE_URL}packs/`): Promise<PackCargado> {
  const raiz = `${base}${id}/`, respuesta = await fetch(`${raiz}pack.json`);
  if (!respuesta.ok) throw new Error(`No se pudo cargar el pack ${id}`);
  const pack = esquemaPack.parse(await respuesta.json() as unknown);
  const rutas = hojasTerreno(pack).map((hoja) => `terreno/${hoja}`);
  rutas.push(...pack.objetos.map(({ hoja }) => `objetos/${hoja}`));
  for (const { id: cual, animaciones } of pack.personajes) rutas.push(...Object.values(animaciones).map(({ hoja }) => `personajes/${cual}/${hoja}`));
  const texturas = new Map(await Promise.all([...new Set(rutas)].map(async (ruta) => {
    const textura = await Assets.load<Texture>(`${raiz}${ruta}`);
    textura.source.scaleMode = 'nearest';
    return [ruta, textura] as const;
  })));
  return {
    pack,
    textura(ruta) { const textura = texturas.get(ruta); if (!textura) throw new Error(`El pack ${id} no tiene ${ruta}`); return textura; },
  };
}
