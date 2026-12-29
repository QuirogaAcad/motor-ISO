# Cómo mostrar a un personaje detrás de una pared

[Read in English](silhouettes.md)

![El jugador pasa detrás de bloques y árboles, y la parte tapada se ve como una figura celeste](capturas/siluetas.gif)

En un juego isométrico, las cosas altas tapan al jugador. Se puede volver transparente la pared, hacerle un agujero o mostrar la parte tapada del personaje en un solo color. motor-ISO hace lo último. El mapa sigue entero y al personaje no se lo pierde nunca.

Así funciona con PixiJS 8. Se puede [probar en la demo](https://quirogaacad.github.io/motor-ISO/): elegí el mapa del laberinto y caminá.

## La idea

Por cada cosa que queda adelante del personaje:

1. Tomar una copia del personaje pintada de un solo color.
2. Recortarla con la forma de lo que tiene adelante.
3. Dibujarla encima de todo.

Del recorte sólo queda la parte tapada.

## 1. Pintar al personaje de un color

Se hace una vez por hoja de dibujos. `source-in` conserva la forma y cambia todos los colores por blanco. Después, `tint` le da el color final.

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

## 2. Convertir la pared en una figura

En PixiJS un sprite puede ser máscara, pero pasa por un filtro. Una máscara `Graphics` usa el stencil, que no tiene bordes suaves y le queda bien al pixel art.

Por eso cada textura se lee una vez, fila por fila, y cada tramo de píxeles opacos se vuelve un rectángulo de un píxel de alto.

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

El resultado es un `GraphicsContext`, así que cien bloques iguales comparten una sola figura.

## 3. Decidir qué está adelante de verdad

Algo tapa al personaje sólo si se cumple todo esto:

- Está visible.
- Se dibuja después que el personaje.
- Su rectángulo en pantalla toca al del personaje.
- Su parte de arriba está más alta que los pies del personaje.

La última es fácil de olvidar. Sin ella, te ponés celeste al pararte arriba de un bloque.

```ts
const hides = (o: Obstacle): boolean =>
  o.visible &&
  o.order > character.zIndex &&
  o.top > feet &&
  character.x < o.x + o.width && character.x + character.width > o.x &&
  character.y < o.y + o.height && character.y + character.height > o.y;
```

Revisar todos los bloques de un mapa grande sería un desperdicio. Al cargar el mapa, los obstáculos se guardan en una grilla de cuadrados de 128 píxeles, y en cada cuadro sólo se miran los que toca el personaje.

## 4. Recortar y dibujar

Cada obstáculo que queda adelante usa un par: una máscara y una copia del personaje. Los pares se crean una vez y se reutilizan.

```ts
const mask = new Graphics();
const silhouette = new Sprite();
silhouette.tint = 0x5ce1ff;
silhouette.zIndex = 1_000_000;
world.addChild(mask, silhouette);
silhouette.setMask({ mask });

// en cada cuadro, por cada obstáculo que queda adelante
mask.context = shapes.get(obstacle.texture)!;
mask.position.set(obstacle.x, obstacle.y);
silhouette.texture = currentWhiteFrame;
silhouette.position.set(character.x, character.y);
silhouette.visible = true;
```

Si dos paredes tapan el mismo brazo, ese brazo se dibuja dos veces con el mismo color sólido y se ve igual. No hace falta unir las figuras.

## Para tener en cuenta

- **Los píxeles medio transparentes no sirven.** Cada píxel cuenta como lleno o vacío. Hay que dibujar con bordes duros.
- **Cada par cuesta una máscara.** Para un jugador está bien. Para una multitud, conviene buscar otra cosa o mostrarlo sólo en los personajes que importan.
- **Leer texturas es lento.** Se hace una vez por textura y se guarda.
- **La noche puede teñir la silueta.** Si oscurecés toda la pantalla, dejá afuera ese color.

## El código de verdad

Estos fragmentos están resumidos. La versión completa está en [`oclusion.ts`](../src/vista/oclusion.ts) y la grilla en [`indice-oclusion.ts`](../src/vista/indice-oclusion.ts). Es MIT, así que lo podés usar.

Si lo resolvés de otra manera, [abrí un issue](https://github.com/QuirogaAcad/motor-ISO/issues) y contame.

## Más guías

- [Bordes redondeados con 16 baldosas](bordes-redondeados.md)
- [El orden de dibujo en un juego isométrico](orden-de-dibujo.md)
- [Día y noche para pixel art](dia-y-noche.md)
