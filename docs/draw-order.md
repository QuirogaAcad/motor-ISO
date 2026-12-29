# Draw order in an isometric game

[Leer en castellano](orden-de-dibujo.md)

![The player walks behind blocks and trees without anything overlapping the wrong way](capturas/siluetas.gif)

In an isometric game, what is closer has to be drawn later. It sounds simple until a character walks between two tiles and its feet vanish under the floor.

This is how motor-ISO solves it with one number per thing. You can [try it in the demo](https://quirogaacad.github.io/motor-ISO/).

## The idea

Cells with the same `x + y` form a line across the screen. They are all equally far away. A larger sum is closer to you.

![A grid with the sum of x and y on each cell. The left one is half drawn, the right one is complete](capturas/orden.png)

Draw the zeros, then the ones, then the twos, and every block covers what is behind it.

## 1. One number for everything

```ts
function depth(x: number, y: number, z: number, layer: number): number {
  return (x + y) * 1000 + z * 10 + layer;
}
```

- `x + y` goes first because it matters most.
- `z` is the height. Between two blocks in the same cell, the upper one goes later.
- `layer` breaks ties in the same place: floor 0, shadow 1, props 2, characters 3, effects 4.

The large steps keep the parts from mixing. With this formula, `z` has to stay below 100.

## 2. Sort once

The map does not move, so it is sorted when it opens and never again. In PixiJS the number goes in `zIndex`.

Only what moves needs a new place. It compares itself with its neighbors in the list and moves as far as needed:

```ts
function place(world: Container, mover: Container): void {
  const { children } = world;
  const start = world.getChildIndex(mover);
  let index = start;
  while (index > 0 && children[index - 1]!.zIndex > mover.zIndex) index--;
  if (index === start) {
    while (index + 1 < children.length && children[index + 1]!.zIndex < mover.zIndex) index++;
  }
  if (index !== start) world.setChildIndex(mover, index);
}
```

Look for the final position first and move once. Moving one place at a time shifts the whole list at every step, and on a large map that takes seconds.

## 3. The feet problem

A character at `x = 13.4` belongs to cell 13, but its feet already touch cell 14. That floor has a larger number, so it is drawn over the feet.

The fix is to give the character the number of the next line, unless something tall there should cover it.

```ts
function walkerDepth(x: number, y: number, z: number, covers: (x: number, y: number) => boolean): number {
  const cx = Math.round(x);
  const cy = Math.round(y);
  const ahead = covers(cx + 1, cy) || covers(cx, cy + 1) ? 0 : 1;
  const progress = Math.max(0, Math.min(1, (x + y - cx - cy + 1) / 2));
  return depth(cx + ahead, cy, Math.floor(z), 3) + progress * 0.9;
}
```

`covers` says whether a cell has a solid block at body height. If it does, the character stays on its own line and the wall hides it. `progress` orders two characters that share a line.

## 4. Things larger than a cell

A prop that takes several cells uses the number of its closest corner: `x + width - 1` and `y + height - 1`.

This works for small footprints. With a long wall it can fail: someone standing in front of its far end may be drawn behind it. Split long things into pieces of one cell.

## What to watch out for

- **Do not sort by the screen `y`.** Something high up has a small `y` and would end up behind.
- **Round the position on screen, not the one used to sort.** Otherwise the order flickers.
- **Test the edges.** Walk around a single block, slowly, on all four sides. Most errors show up there.

## The real code

The number is in [`proyeccion.ts`](../src/vista/proyeccion.ts), characters are in [`orden-entidades.ts`](../src/vista/orden-entidades.ts) and the insertion is in [`orden-moviles.ts`](../src/vista/orden-moviles.ts).

## More guides

- [Rounded floor edges with 16 tiles](rounded-floors.md)
- [How to show a character behind a wall](silhouettes.md)
- [Day and night for pixel art](day-and-night.md)
