# Day and night for pixel art

[Leer en castellano](dia-y-noche.md)

![The same street goes from day to night and the lamps turn on](capturas/dia.gif)

The quick way to make night is a dark blue rectangle over everything. It works, but the drawing turns flat and the lamps look like stickers.

motor-ISO uses a small shader that treats lights and shadows differently. You can [move the time slider in the demo](https://quirogaacad.github.io/motor-ISO/): pick the Night shift map.

## The idea

1. Draw the world into a texture.
2. Draw the glow of the lamps into another one.
3. Mix both in a single pass.

```ts
renderer.render({ container: world, target: worldTexture, clear: true });
renderer.render({ container: glows, target: glowTexture, clear: true, clearColor: [0, 0, 0, 1] });
renderer.render({ container: finalQuad, clear: true });
```

By day, none of this runs. The world goes straight to the screen.

## 1. Tint lights and shadows apart

At night, dark areas turn deep blue, but light areas keep more of their color. That difference keeps the drawing readable.

```glsl
vec3 base = texture(uWorld, vUV).rgb;
float light = dot(base, vec3(0.299, 0.587, 0.114));

vec3 tint = mix(uShadows, uLights, smoothstep(0.05, 0.85, light));
vec3 color = mix(vec3(light), base, uSaturation) * tint;
```

`light` is how bright the pixel is. `uShadows` and `uLights` are the two tints, and `smoothstep` goes from one to the other.

| Time | Light areas | Dark areas | Saturation |
| --- | --- | --- | --- |
| Noon | `#ffffff` | `#ffffff` | 1 |
| Sunset | `#ffcf96` | `#a884ac` | 1.1 |
| Night | `#7f92d8` | `#30387a` | 0.75 |

There are a few more rows, for dawn and early morning. Each hour blends the two nearest ones.

## 2. Let the lamps bring the color back

If you just add light on top, the floor turns white. Here the lamp goes back to the original color of the pixel and pushes it a little toward its own.

```glsl
vec3 glow = texture(uGlow, vUV).rgb;
float strength = max(glow.r, max(glow.g, glow.b));
if (strength > 0.0) {
  vec3 lit = mix(base, vec3(light), 0.3) * mix(vec3(1.0), glow / strength, 0.75) * 1.25;
  color = mix(color, max(color, lit), min(strength, 1.0));
}
```

`max` makes sure a lamp never darkens anything.

## 3. A glow that looks like pixel art

A smooth gradient does not fit with hard pixels. This glow has three flat steps, and the edge between them alternates one pixel yes and one pixel no.

```ts
const STEPS = [0.24, 0.55, 1];
const RADII = [1, 0.68, 0.38];

function glowAt(x: number, y: number, radius: number): number {
  const distance = Math.hypot(x, y / 0.7);
  const dither = (Math.floor(x) + Math.floor(y)) % 2 === 0 ? 0 : 2.4;
  let strength = 0;
  RADII.forEach((part, i) => {
    if (distance + dither <= radius * part) strength = STEPS[i]!;
  });
  return strength;
}
```

The `0.7` flattens the circle so it lies on the isometric floor. It is drawn once into a white texture and `tint` gives it the color of each lamp. Glows use the `add` blend mode, so two lamps together shine more.

## Small touches

- **Lamps do not turn on together.** Each one waits for a slightly different darkness.
- **They flicker a little,** about 5% up and down.
- **The player has a faint glow,** so you never lose them.

## What to watch out for

- **Draw the art as if it were noon.** The shader does the rest.
- **Use `nearest` on both textures.** Otherwise the pixels turn blurry.
- **Some colors should not change.** motor-ISO leaves out the color of the [silhouette behind walls](silhouettes.md).
- **It costs two extra full-screen textures.** Free them when the window changes size.

## The real code

The snippets are shortened. The shader is in [`sombreador.ts`](../src/vista/sombreador.ts), the lamps in [`luces.ts`](../src/vista/luces.ts), the glow in [`halo.ts`](../src/vista/halo.ts) and the colors of each hour in [`dia.ts`](../src/reglas/dia.ts).

## More guides

- [Rounded floor edges with 16 tiles](rounded-floors.md)
- [Draw order in an isometric game](draw-order.md)
- [How to show a character behind a wall](silhouettes.md)
