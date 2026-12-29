<p align="center"><img src="docs/capturas/letrero.gif" width="100%" alt="The name motor-ISO is built block by block while dummies run around it"></p>

<h1 align="center">motor-ISO</h1>

<p align="center">
  <b>Make isometric games that run in the browser.</b><br>
  Block worlds, crisp pixel art and art packs you can swap without touching the code.
</p>

<p align="center">
  <a href="https://github.com/QuirogaAcad/motor-ISO/actions/workflows/pruebas.yml"><img src="https://github.com/QuirogaAcad/motor-ISO/actions/workflows/pruebas.yml/badge.svg" alt="Tests"></a>
  <img src="https://img.shields.io/badge/TypeScript-1b2130?logo=typescript&logoColor=ffc527" alt="TypeScript">
  <img src="https://img.shields.io/badge/PixiJS_8-1b2130" alt="PixiJS 8">
  <a href="LICENSE"><img src="https://img.shields.io/badge/code-MIT-ffc527?labelColor=1b2130" alt="Code MIT"></a>
</p>

<p align="center">
  <a href="#getting-started"><b>Getting started</b></a> ·
  <a href="#features">Features</a> ·
  <a href="#art-packs">Art packs</a> ·
  <a href="README.md">Español</a>
</p>

The sign above is just another map: the engine draws it, and you can walk on it or take it apart.

## Tested by crashing

It's a crash-test track, so a dummy takes the hits. It runs, jumps, dodges and gets back up for the next one.

<p align="center"><img src="docs/capturas/choque.gif" width="100%" alt="A dummy runs along the track, dodges and crashes into a wall"></p>

### Never lost behind a wall

The silhouette is cut to the exact shape of whatever is in front.

<p align="center"><img src="docs/capturas/siluetas.gif" width="100%" alt="The dummy walks behind walls and its silhouette stays visible"></p>

### Terrain that dresses itself

Place a block and the edges, walls and shadows around it fall into place.

<p align="center"><img src="docs/capturas/construir.gif" width="100%" alt="Blocks appear and the terrain adjusts"></p>

### Day and night

The whole world changes tone and the lamps turn on one by one.

<p align="center"><img src="docs/capturas/dia.gif" width="100%" alt="Afternoon turns into night and the lamps turn on"></p>

### Liquids with body

Deep water blocks the way. In oil you sink a little and walk slowly.

<p align="center"><img src="docs/capturas/aceite.gif" width="100%" alt="The dummy crosses a puddle of oil"></p>

## Getting started

```bash
git clone https://github.com/QuirogaAcad/motor-ISO.git
cd motor-ISO
npm install
npm run dev
```

You need Node 22 or newer. The crash track opens: move with WASD, jump with Space, dodge with Shift. F3 toggles the test panel.

## Features

- **Block world** with real heights: walk over it, under it, or edit it while you play
- **Readable maps**: plain text files where each number is the height of a cell
- **Swappable art**: each pack is a folder; change the folder and the whole game changes
- **Terrain that dresses itself**: walls, edges, shadows and rounded floors
- **Stairs, jumps, falls** and dodges that can end in a crash
- **Silhouettes** when something hides the character
- **Liquids**: deep water blocks the way and oil slows you down
- **Click to walk**, and patrols that find their own way
- **Day and night**, with lamps that turn on one by one
- **Keyboard, mouse, gamepad and touch**
- **Sharp pixels** on any screen, and large maps that stay light

## Use it in a game

```ts
import { abrirEscena, cargarPack, esquemaMapa } from './src';

const arte = await cargarPack('pruebas');
const mapa = esquemaMapa.parse(await (await fetch('/mapas/my-map.json')).json());
const escena = await abrirEscena(document.querySelector('#escena')!, mapa, arte);
escena.hora = 21;
```

## Art packs

<p align="center"><img src="docs/capturas/pack.png" width="100%" alt="The pieces of the test pack: dummy, props, floors, walls and stairs"></p>

The code ships no drawings. Everything on screen comes from a folder in `public/packs/`. Copy `pruebas`, replace the sheets, run `npm run validar` to check sizes and open `?pack=<id>`. Sheet sizes are listed in [docs/formato-de-pack.md](docs/formato-de-pack.md) (Spanish).

Code comments and docs are in Spanish.

## Join in

Found a bug, have an idea or made a pack? Post it in [Issues](https://github.com/QuirogaAcad/motor-ISO/issues). If you make a game with it, share that too.

If you like it, a ⭐ helps more people find it.

## License

- **Code:** [MIT](LICENSE).
- **Test pack art, dummy included:** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Use it and change it, even in games you sell, with credit to **Gabo, motor-ISO**.

Other packs may come with their own license.
