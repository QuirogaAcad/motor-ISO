<h1 align="center">motor-ISO</h1>

<p align="center">
  A 2.5D isometric engine for the browser.<br>
  Block worlds, crisp pixel art and art packs you can swap without touching the code.
</p>

<p align="center"><a href="README.md">Español</a></p>

<p align="center"><img src="docs/capturas/choque.gif" width="100%" alt="A crash test dummy runs, dodges and slams into a wall"></p>

The test bench is a crash track and the hero is a dummy. It runs into everything the engine can do.

### Nobody gets lost behind a wall

The silhouette is cut to the exact shape of whatever is in front.

<p align="center"><img src="docs/capturas/siluetas.gif" width="100%" alt="The dummy walks behind walls and its silhouette shows"></p>

### Terrain dresses itself

Place a block and the surrounding edges, walls and shadows follow.

<p align="center"><img src="docs/capturas/construir.gif" width="100%" alt="Blocks appear and the terrain adapts"></p>

### Day and night

The whole world shifts tone and the lamps come on one by one.

<p align="center"><img src="docs/capturas/dia.gif" width="100%" alt="Afternoon turns into night and the lamps light up"></p>

### Liquids with weight

Deep water blocks the way. Oil slows you down as you sink in.

<p align="center"><img src="docs/capturas/aceite.gif" width="100%" alt="The dummy wades through an oil spill"></p>

## Getting started

```bash
npm install
npm run dev
```

You need Node 22 or newer. Press F3 for the test panel.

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

## Art packs

<p align="center"><img src="docs/capturas/pack.png" width="100%" alt="The pieces of the test pack: dummy, props, floors, walls and stairs"></p>

The code ships no drawings. Everything on screen comes from a folder in `public/packs/`. Copy `pruebas`, replace the sheets, run `npm run validar` to check sizes and open `?pack=<id>`. Sheet sizes are listed in [docs/formato-de-pack.md](docs/formato-de-pack.md) (Spanish).

Code comments and docs are in Spanish.

## License

- **Code:** [MIT](LICENSE).
- **Test pack art, dummy included:** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Use it and change it, even in games you sell, with credit to **Gabo, motor-ISO**.

Other packs may come with their own license.
