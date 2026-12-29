import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { createServer } from 'vite';

/** Saca una foto de cada mapa en `docs/capturas/`. Con un nombre, sólo de ése: `npm run capturas -- pista`. */
const TOMAS = [
  { mapa: 'pista' },
  { mapa: 'letrero' },
  { mapa: 'escaleras' },
  { mapa: 'siluetas' },
  { mapa: 'piletas' },
  { mapa: 'laberinto' },
  { mapa: 'pista-grande' },
  { mapa: 'turno-noche' },
];
const pedida = process.argv[2], servidor = await createServer({ logLevel: 'error', server: { port: 0, host: '127.0.0.1' } });
await servidor.listen(); await mkdir('docs/capturas', { recursive: true });
const navegador = await chromium.launch({ args: ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const pendientes = TOMAS.filter(({ mapa }) => !pedida || mapa === pedida);
/** Una pestaña que va sacando las que faltan. */
async function sacar(): Promise<void> {
  const pagina = await navegador.newPage({ viewport: { width: 1280, height: 720 } }), fallas: string[] = [];
  pagina.on('pageerror', ({ message }) => { fallas.push(message); });
  for (let toma = pendientes.shift(); toma; toma = pendientes.shift()) {
    const { mapa } = toma;
    await pagina.goto(`${servidor.resolvedUrls!.local[0]!}?mapa=${mapa}&sin-panel`);
    await pagina.waitForSelector(`#escena[data-lista='${mapa}']`, { timeout: 60_000 });
    await pagina.waitForTimeout(1200);
    await pagina.screenshot({ path: `docs/capturas/${mapa}.png` });
    if (fallas.length) throw new Error(`${mapa}: ${fallas.join(' · ')}`);
    console.log(`docs/capturas/${mapa}.png`);
  }
}
try { await Promise.all([sacar(), sacar()]); } finally { await navegador.close(); await servidor.close(); }
