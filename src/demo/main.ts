import { esquemaMapa } from '../mundo/mapa';
import { cargarPack } from '../vista/cargar-pack';
import { abrirEscena, type EscenaViva } from '../vista/escena';
import { crearPanel } from './panel';
import { elegirIdioma, textosDe } from './textos';

const archivos = import.meta.glob<unknown>('../../mapas/*.json', { eager: true, import: 'default' });
const mapas = Object.values(archivos).map((datos) => esquemaMapa.parse(datos)).sort((a, b) => a.nombre.localeCompare(b.nombre));

/** Para mirar y tocar todo desde la consola del navegador. */
declare global { interface Window { motor: EscenaViva } }

/** Abre el mapa de la dirección, `?mapa=<id>&pack=<id>`, o la pista de choques. */
async function iniciar(destino: HTMLElement): Promise<void> {
  const parametros = new URLSearchParams(window.location.search), arte = await cargarPack(parametros.get('pack') ?? 'pruebas');
  const idioma = elegirIdioma(parametros.get('idioma'), navigator.language); document.documentElement.lang = idioma; document.title = textosDe(idioma).titulo;
  const abrir = async (id: string): Promise<void> => {
    const mapa = mapas.find((uno) => uno.id === id); if (!mapa) throw new Error(`No existe el mapa ${id}`);
    delete destino.dataset.lista; (window.motor as EscenaViva | undefined)?.destruir();
    window.motor = await abrirEscena(destino, mapa, arte);
    if (parametros.has('hora')) window.motor.hora = Number(parametros.get('hora'));
    destino.dataset.lista = mapa.id;
  };
  const inicial = parametros.get('mapa') ?? 'pista';
  await abrir(inicial);
  if (!parametros.has('sin-panel')) crearPanel(destino, mapas, inicial, idioma, abrir);
}

const destino = document.querySelector<HTMLElement>('#escena')!;
iniciar(destino).catch((error: unknown) => {
  console.error(error);
  destino.innerHTML = '<p class="falla"></p>';
  destino.firstElementChild!.textContent = `No se pudo abrir: ${error instanceof Error ? error.message : String(error)}`;
});
