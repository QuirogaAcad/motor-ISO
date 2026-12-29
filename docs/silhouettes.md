# How to show a character behind a wall

[Leer en castellano](siluetas.md)

![The player walks behind blocks and trees, and the hidden part shows as a flat blue shape](capturas/siluetas.gif)

In an isometric game, tall things hide the player. You can fade the wall, cut a hole in it, or show the hidden part of the character as a flat color. motor-ISO does the last one. The map stays solid and you never lose the character.

This is how it works with PixiJS 8. You can [try it in the demo](https://quirogaacad.github.io/motor-ISO/): pick the maze map and walk around.

## The idea

For each thing in front of the character:

1. Take a copy of the character painted in one color.
2. Cut it with the shape of the thing in front.
3. Draw it on top of everything.

Only the hidden part of the character survives the cut.

## 1. Paint the character in one color

This runs once per sprite sheet. `source-in` keeps the shape and replaces every color with white. Later, `tint` gives it the final color.

```ts
function whiten(sheet: Texture): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = sheet.width;
  canvas.height = sheet.height;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(sheet.source.resource as CanvasImageSource, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const white = Texture.from(canvas);
  white.source.scaleMode = 'nearest';
  return white;
}
```

## 2. Turn the wall into a shape

A PixiJS sprite can be a mask, but that goes through a filter. A `Graphics` mask uses the stencil buffer, which has no soft edges and suits pixel art well.

So each texture is read once, row by row, and every run of opaque pixels becomes a rectangle one pixel tall.

```ts
function shapeOf(texture: Texture): GraphicsContext {
  const { frame, source } = texture;
  const { width, height } = frame;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(source.resource as CanvasImageSource, frame.x, frame.y, width, height, 0, 0, width, height);
  const { data } = ctx.getImageData(0, 0, width, height);

  const shape = new GraphicsContext();
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const start = x;
      while (x < width && data[(y * width + x) * 4 + 3]! > 127) x++;
      if (x > start) shape.rect(start, y, x - start, 1);
    }
  }
  return shape.fill(0xffffff);
}
```

The result is a `GraphicsContext`, so a hundred equal blocks can share one shape.

## 3. Decide what is really in front

A thing hides the character only when all of this is true:

- It is visible.
- It is drawn after the character.
- Its rectangle on screen touches the character's.
- Its top is higher than the character's feet.

The last one is easy to miss. Without it, you turn blue while standing on top of a block.

```ts
const hides = (o: Obstacle): boolean =>
  o.visible &&
  o.order > character.zIndex &&
  o.top > feet &&
  character.x < o.x + o.width && character.x + character.width > o.x &&
  character.y < o.y + o.height && character.y + character.height > o.y;
```

Checking every block on a large map would be a waste. Obstacles are stored in a grid of 128 pixel squares when the map loads, and each frame only looks at the squares the character touches.

## 4. Cut and draw

Each obstacle in front uses a pair: one mask and one copy of the character. The pairs are created once and reused.

```ts
const mask = new Graphics();
const silhouette = new Sprite();
silhouette.tint = 0x5ce1ff;
silhouette.zIndex = 1_000_000;
world.addChild(mask, silhouette);
silhouette.setMask({ mask });

// every frame, for each obstacle in front
mask.context = shapes.get(obstacle.texture)!;
mask.position.set(obstacle.x, obstacle.y);
silhouette.texture = currentWhiteFrame;
silhouette.position.set(character.x, character.y);
silhouette.visible = true;
```

If two walls hide the same arm, that arm is drawn twice in the same solid color, so it looks the same. There is no need to join the shapes.

## What to watch out for

- **Half-transparent pixels do not work.** Every pixel counts as solid or empty. Draw with hard edges.
- **Each pair costs a mask.** That is fine for one player. For a crowd, look for something else, or show it only for the characters that matter.
- **Reading textures is slow.** Do it once per texture and keep the result.
- **Night can tint the silhouette.** If you darken the whole screen, leave this color out.

## The real code

These snippets are shortened. The full version is in [`oclusion.ts`](../src/vista/oclusion.ts), and the grid is in [`indice-oclusion.ts`](../src/vista/indice-oclusion.ts). The code uses Spanish names: `silueta` is silhouette, `mascara` is mask and `techo` is top. It is MIT, so you can take it.

If you solve this in another way, [open an issue](https://github.com/QuirogaAcad/motor-ISO/issues) and tell me about it.

## More guides

- [Rounded floor edges with 16 tiles](rounded-floors.md)
- [Draw order in an isometric game](draw-order.md)
- [Day and night for pixel art](day-and-night.md)
