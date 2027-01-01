<p align="center"><img src="docs/capturas/letrero.gif" width="100%" alt="The name motor-ISO is built block by block while dummies run around it"></p>

<h1 align="center"><img src="public/icono.png" width="40" alt=""> motor-ISO</h1>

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
  <a href="https://quirogaacad.github.io/motor-ISO/"><b>▶ Play the demo</b></a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#features">Features</a> ·
  <a href="#art-packs">Art packs</a> ·
  <a href="docs/how-it-works.md">How it works</a> ·
  <a href="README.es.md">Español</a>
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

You need Node 22 or newer. To start your own game, use the **Use this template** button on GitHub. The crash track opens: move with WASD, jump with Space, dodge with Shift. F3 toggles the test panel.

## Features

- **Block world** with real heights: walk over it, under it, or edit it while you play
- **Readable maps**: plain text files where each number is the height of a cell
- **Swappable art**: each pack is a folder; change the folder and the whole game changes
- **Terrain that dresses itself**: walls, edges, shadows and rounded floors
- **Stairs, jumps, falls** and dodges that can end in a crash
- **Silhouettes** when something hides the character ([how it works](docs/silhouettes.md))
- **Liquids**: deep water blocks the way and oil slows you down
- **Click to walk**, and patrols that find their own way
- **Day and night**, with lamps that turn on one by one
- **Keyboard, mouse, gamepad and touch**
- **Sharp pixels** on any screen, and large maps that stay light

## Guides

How the engine solves some common problems, step by step and with code you can copy.

- [Rounded floor edges with 16 tiles](docs/rounded-floors.md)
- [Draw order in an isometric game](docs/draw-order.md)
- [How to show a character behind a wall](docs/silhouettes.md)
- [Day and night for pixel art](docs/day-and-night.md)

## Controls

| Action | Keyboard and mouse | Gamepad | Touch |
| --- | --- | --- | --- |
| Move | WASD or arrows | Stick or D-pad | Stick |
| Jump | Space | A | ▲ |
| Dodge | Shift or K | B, X, LB or RB | » |
| Walk to a spot | Click | | |
| Zoom | Wheel | | |
| Test panel | F3 | | |

## Test maps

Pick one from the panel or with `?mapa=<id>`.

| Map | What it tests |
| --- | --- |
| `pista` | A bit of everything |
| `letrero` | The name of the engine, made of blocks |
| `escaleras` | Stairs in four directions, jumps and a fall that hurts |
| `siluetas` | Walls and tall props that hide you |
| `piletas` | Deep water and oil |
| `laberinto` | Three patrols finding their way |
| `pista-grande` | 96×96 cells and 520 props |
| `turno-noche` | Lamps and time of day |

## Use it in a game

```ts
import { abrirEscena, cargarPack, esquemaMapa } from './src';

const arte = await cargarPack('pruebas');
const mapa = esquemaMapa.parse(await (await fetch('/mapas/my-map.json')).json());
const escena = await abrirEscena(document.querySelector('#escena')!, mapa, arte);
escena.hora = 21;
```

To choose different keyboard controls, pass a fourth argument to `abrirEscena`, for example `{ saltar: ['KeyJ'] }`. Each action uses an array of `KeyboardEvent.code` values (`izquierda`, `derecha`, `arriba`, `abajo`, `saltar` and `esquivar`). Omitted actions keep their default keys; an empty array disables that keyboard action.

## Art packs

<p align="center"><img src="docs/capturas/pack.png" width="100%" alt="The pieces of the test pack: dummy, props, floors, walls and stairs"></p>

The code ships no drawings. Everything on screen comes from a folder in `public/packs/`, and swapping it changes the whole game:

```
public/packs/<id>/
  pack.json        blocks, floors, props and characters
  terreno/         floors, walls, edges, shadows, stairs
  objetos/         one PNG per prop
  personajes/      one sheet per animation, in eight directions
```

1. Copy `public/packs/pruebas` under another name.
2. Replace the sheets. Sizes are in [docs/pack-format.md](docs/pack-format.md).
3. Run `npm run validar`: it tells you what is missing or has the wrong size.
4. Open `?pack=<id>`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Opens the test bench |
| `npm run build` | Checks types and builds the version to publish |
| `npm run pruebas` | Runs the tests |
| `npm run validar` | Checks packs and maps |
| `npm run capturas` | Takes the screenshots in `docs/capturas/`; the first time it needs `npx playwright install chromium` |
| `npm run banco` | Measures how long the rules take on the largest map |

## How it is organized

`src/mundo` (world) and `src/reglas` (rules) know nothing about screens, so they are tested on their own. `src/entrada` gathers the controls, `src/vista` draws, and `src/demo` is the test bench. More in [docs/how-it-works.md](docs/how-it-works.md).

Names and comments in the code are in Spanish. Issues and pull requests are welcome in either language.

## Join in

Found a bug, have an idea or made a pack? Post it in [Issues](https://github.com/QuirogaAcad/motor-ISO/issues). If you make a game with it, share that too.

If you like it, a ⭐ helps more people find it.

## License

- **Code:** [MIT](LICENSE).
- **Test pack art, dummy included:** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Use it and change it, even in games you sell, with credit to **Gabo, motor-ISO**.

Other packs may come with their own license.
