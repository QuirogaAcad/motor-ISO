# How it works

[Español](como-funciona.md)

## Measurements

A cell is a 64×32 pixel diamond and each height step goes up 16 pixels. A block takes one cell and two height steps. A character takes one cell and needs three free steps, so it fits under a ceiling two blocks up.

```
screen x = (x − y) × 32
screen y = (x + y) × 16 − z × 16
```

East goes down to the right and south goes down to the left.

## Draw order

Everything in the world is a child of the same container and has a number: `(x + y) × 1000 + z × 10 + layer`. The map is sorted once, when it opens. After that, each thing that moves finds its place among its neighbors without sorting the rest again.

A walking character is between two cells most of the time. Its number comes from the cells it touches, unless one of them holds something that covers it.

## Terrain

`vestirBloque` takes a block and its neighbors and returns pieces: left and right walls where nobody is next to it, the base floor, painted floors, the shadow of whatever is higher, the back crest, a detail now and then and the front edge. Randomness comes from the position, so a map always looks the same.

Painted floors are stored on corners, not on cells. Each cell looks at its four corners and gets a number from 0 to 15: top 1, right 2, bottom 4, left 8.

## Baking

Blocks are grouped in zones of 8×8 cells and, inside each zone, in strips of equal depth. Each strip is drawn once into a texture and from then on it is a single image. Only the zones near the camera are ready: one is baked per frame while you walk, and the ones left behind are released. Placing or removing a block rebuilds its zone and the ones it touches.

## Silhouettes

When something is in front of the player, its opaque shape is used to cut a single-color copy of the character. That is why the art cannot have half-transparent pixels.

[Step by step, with code](silhouettes.md).

## Rules

`pasoPersonaje` moves the game 1/60 of a second forward from an intention: where to move, whether to jump and whether to dodge. It does not matter if it came from the keyboard, a gamepad or a path. The same intentions always lead to the same place.

A dodge is fully planned before it starts: it looks for the last supported point, crosses one-cell gaps and, if something solid cuts it short, it ends in a crash.

## Night

By day the world is drawn directly. When it gets dark it is first drawn into a texture, light and dark areas get different tints, and the glow of the lamps is added.
