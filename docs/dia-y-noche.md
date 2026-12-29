# Día y noche para pixel art

[Read in English](day-and-night.md)

![La misma calle pasa del día a la noche y se prenden las lámparas](capturas/dia.gif)

La forma rápida de hacer la noche es un rectángulo azul oscuro encima de todo. Funciona, pero el dibujo se aplasta y las lámparas parecen calcomanías.

motor-ISO usa un shader chico que trata distinto a las luces y a las sombras. Se puede [mover la hora en la demo](https://quirogaacad.github.io/motor-ISO/): elegí el mapa del turno noche.

## La idea

1. Dibujar el mundo en una textura.
2. Dibujar el brillo de las lámparas en otra.
3. Mezclar las dos en una sola pasada.

```ts
renderer.render({ container: world, target: worldTexture, clear: true });
renderer.render({ container: glows, target: glowTexture, clear: true, clearColor: [0, 0, 0, 1] });
renderer.render({ container: finalQuad, clear: true });
```

De día no corre nada de esto. El mundo va directo a la pantalla.

## 1. Teñir por separado luces y sombras

De noche, lo oscuro se vuelve azul profundo, pero lo claro conserva más su color. Esa diferencia hace que el dibujo se siga entendiendo.

```glsl
vec3 base = texture(uWorld, vUV).rgb;
float light = dot(base, vec3(0.299, 0.587, 0.114));

vec3 tint = mix(uShadows, uLights, smoothstep(0.05, 0.85, light));
vec3 color = mix(vec3(light), base, uSaturation) * tint;
```

`light` es cuánto brilla el píxel. `uShadows` y `uLights` son los dos tonos, y `smoothstep` pasa de uno al otro.

| Hora | Lo claro | Lo oscuro | Saturación |
| --- | --- | --- | --- |
| Mediodía | `#ffffff` | `#ffffff` | 1 |
| Atardecer | `#ffcf96` | `#a884ac` | 1.1 |
| Noche | `#7f92d8` | `#30387a` | 0.75 |

Hay algunas filas más, para el amanecer y la mañana. Cada hora mezcla las dos más cercanas.

## 2. Que las lámparas devuelvan el color

Si sólo se suma luz encima, el piso se vuelve blanco. Acá la lámpara recupera el color original del píxel y lo lleva un poco hacia el suyo.

```glsl
vec3 glow = texture(uGlow, vUV).rgb;
float strength = max(glow.r, max(glow.g, glow.b));
if (strength > 0.0) {
  vec3 lit = mix(base, vec3(light), 0.3) * mix(vec3(1.0), glow / strength, 0.75) * 1.25;
  color = mix(color, max(color, lit), min(strength, 1.0));
}
```

`max` asegura que una lámpara nunca oscurezca nada.

## 3. Un brillo que parezca pixel art

Un degradado suave no queda bien con píxeles duros. Este brillo tiene tres escalones planos, y en el borde entre ellos se alterna un píxel sí y uno no.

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

El `0.7` aplasta el círculo para que se apoye en el piso isométrico. Se dibuja una vez en una textura blanca y `tint` le da el color de cada lámpara. Los brillos usan el modo `add`, así que dos lámparas juntas alumbran más.

## Detalles chicos

- **Las lámparas no se prenden todas juntas.** Cada una espera una oscuridad un poco distinta.
- **Titilan apenas,** un 5 % para arriba y para abajo.
- **El jugador tiene un brillo tenue,** así no se lo pierde de vista.

## Para tener en cuenta

- **Dibujá el arte como si fuera mediodía.** El shader hace el resto.
- **Usá `nearest` en las dos texturas.** Si no, los píxeles se ven borrosos.
- **Algunos colores no tienen que cambiar.** motor-ISO deja afuera el de la [silueta detrás de las paredes](siluetas.md).
- **Cuesta dos texturas más, del tamaño de la pantalla.** Hay que liberarlas cuando cambia la ventana.

## El código de verdad

Los fragmentos están resumidos. El shader está en [`sombreador.ts`](../src/vista/sombreador.ts), las lámparas en [`luces.ts`](../src/vista/luces.ts), el brillo en [`halo.ts`](../src/vista/halo.ts) y los colores de cada hora en [`dia.ts`](../src/reglas/dia.ts).

## Más guías

- [Bordes redondeados con 16 baldosas](bordes-redondeados.md)
- [El orden de dibujo en un juego isométrico](orden-de-dibujo.md)
- [Cómo mostrar a un personaje detrás de una pared](siluetas.md)
