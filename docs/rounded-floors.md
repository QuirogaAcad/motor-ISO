# Rounded floor edges with 16 tiles

[Leer en castellano](bordes-redondeados.md)

![Asphalt, a mat and water with rounded edges on an isometric map](capturas/pista.png)

You paint a road on a tile map and every edge is a staircase. The usual fix is to look at the eight neighbors of each cell, which can take up to 47 different tiles.

There is a shorter way: store the floor on the corners instead of the cells. Then 16 tiles cover every case. motor-ISO does this for asphalt, mats, water and oil. You can [see it in the demo](https://quirogaacad.github.io/motor-ISO/).

## The idea

Each cell has four corners. Each corner either has the floor or does not. Two options for four corners make 16 combinations.

![The 16 combinations of painted corners, numbered from 0 to 15](capturas/combinaciones.png)

A filled circle is a painted corner. The number adds them up: top 1, right 2, bottom 4 and left 8.

Neighbor cells share corners, so they always agree on where the edge goes.

## 1. Store one more row and one more column

A map of 10×10 cells has 11×11 corners. In motor-ISO they are lines of text, one letter per corner. A dot leaves the base floor:

```json
"esquinas": [
  ".....",
  ".aaa.",
  ".aaa.",
  "....."
]
```

This paints a small patch of asphalt with round corners. (`esquinas` means corners.)

## 2. Find the number

```ts
type Corner = (x: number, y: number) => string | undefined;

function combination(corner: Corner, x: number, y: number, floor: string): number {
  return Number(corner(x, y) === floor)              // top: 1
    | Number(corner(x + 1, y) === floor) << 1        // right: 2
    | Number(corner(x + 1, y + 1) === floor) << 2    // bottom: 4
    | Number(corner(x, y + 1) === floor) << 3;       // left: 8
}
```

## 3. Draw the tile

The sheet has one column for each combination, so the number is the column.

```ts
for (const floor of floors) {
  const index = combination(corner, x, y, floor.id);
  if (index === 0) continue;
  const column = index;
  const row = (y % 4) * 4 + (x % 4);
  drawTile(floor.sheet, column * 64, row * 32, 64, 32);
}
```

The 16 rows are optional. They are the same edges with a different piece of texture, so a large area does not look like one repeated stamp. With a plain floor, one row is enough.

## 4. Stack the floors

Tiles are transparent where there is no floor, so they are drawn over the base one. Where water touches asphalt, both edges are drawn, one on top of the other. You do not need special tiles for each pair of floors.

## Drawing the tiles

One rule makes everything match: **the edge crosses each side of the cell at its midpoint.** If all the tiles follow it, any two of them fit together.

Look closely at 5 and 10, where two opposite corners are painted. You have to choose between joining them or keeping them apart. Pick one and use it on both.

## What to watch out for

- **You paint corners, not cells.** One painted corner makes a round spot that touches four cells.
- **The edge runs through the middle of a cell.** Decide when a cell counts as water. motor-ISO asks for three wet corners out of four.
- **Thin lines need care.** A line of single corners gives a path about one cell wide.

## The real code

The snippets are shortened. The full version is in [`vestido.ts`](../src/mundo/vestido.ts), which also places walls, shadows and rims. The sizes of each sheet are in the [pack format](pack-format.md).

## More guides

- [Draw order in an isometric game](draw-order.md)
- [How to show a character behind a wall](silhouettes.md)
- [Day and night for pixel art](day-and-night.md)
