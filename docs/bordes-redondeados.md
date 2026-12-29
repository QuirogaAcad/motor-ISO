# Bordes redondeados con 16 baldosas

[Read in English](rounded-floors.md)

![Asfalto, colchoneta y agua con bordes redondeados en un mapa isométrico](capturas/pista.png)

Pintás un camino en un mapa de baldosas y todos los bordes salen en escalera. Lo habitual es mirar las ocho vecinas de cada celda, y eso puede llevar hasta 47 baldosas distintas.

Hay un camino más corto: guardar el piso en las esquinas y no en las celdas. Así, 16 baldosas cubren todos los casos. motor-ISO lo usa para el asfalto, la colchoneta, el agua y el aceite. Se puede [ver en la demo](https://quirogaacad.github.io/motor-ISO/).

## La idea

Cada celda tiene cuatro esquinas. Cada esquina tiene el piso o no lo tiene. Dos opciones en cuatro esquinas dan 16 combinaciones.

![Las 16 combinaciones de esquinas pintadas, numeradas de 0 a 15](capturas/combinaciones.png)

Un círculo lleno es una esquina pintada. El número las suma: arriba 1, derecha 2, abajo 4 e izquierda 8.

Las celdas vecinas comparten esquinas, así que siempre coinciden en por dónde pasa el borde.

## 1. Guardar una fila y una columna más

Un mapa de 10×10 celdas tiene 11×11 esquinas. En motor-ISO son renglones de texto, con una letra por esquina. El punto deja el piso de base:

```json
"esquinas": [
  ".....",
  ".aaa.",
  ".aaa.",
  "....."
]
```

Esto pinta una manchita de asfalto con las puntas redondas.

## 2. Sacar el número

```ts
type Corner = (x: number, y: number) => string | undefined;

function combination(corner: Corner, x: number, y: number, floor: string): number {
  return Number(corner(x, y) === floor)              // top: 1
    | Number(corner(x + 1, y) === floor) << 1        // right: 2
    | Number(corner(x + 1, y + 1) === floor) << 2    // bottom: 4
    | Number(corner(x, y + 1) === floor) << 3;       // left: 8
}
```

## 3. Dibujar la baldosa

La hoja tiene una columna por combinación, así que el número es la columna.

```ts
for (const floor of floors) {
  const index = combination(corner, x, y, floor.id);
  if (index === 0) continue;
  const column = index;
  const row = (y % 4) * 4 + (x % 4);
  drawTile(floor.sheet, column * 64, row * 32, 64, 32);
}
```

Las 16 filas son opcionales. Son los mismos bordes con otro pedazo de textura, para que una zona grande no parezca un sello repetido. Con un piso liso alcanza una fila.

## 4. Apilar los pisos

Las baldosas son transparentes donde no hay piso, así que se dibujan encima del de base. Donde el agua toca el asfalto se dibujan los dos bordes, uno arriba del otro. No hacen falta baldosas especiales para cada par de pisos.

## Cómo dibujar las baldosas

Una sola regla hace que todo encaje: **el borde cruza cada lado de la celda por la mitad.** Si todas la cumplen, dos baldosas cualesquiera calzan.

Mirá bien la 5 y la 10, donde hay dos esquinas opuestas pintadas. Hay que elegir entre unirlas o dejarlas separadas. Elegí una opción y usala en las dos.

## Para tener en cuenta

- **Se pintan esquinas, no celdas.** Una sola esquina pintada hace una mancha redonda que toca cuatro celdas.
- **El borde pasa por el medio de la celda.** Hay que decidir cuándo una celda cuenta como agua. motor-ISO pide tres esquinas mojadas de cuatro.
- **Las líneas finas piden cuidado.** Una hilera de esquinas sueltas da un camino de más o menos una celda de ancho.

## El código de verdad

Los fragmentos están resumidos. La versión completa está en [`vestido.ts`](../src/mundo/vestido.ts), que también pone paredes, sombras y rebordes. Las medidas de cada hoja están en el [formato de pack](formato-de-pack.md).

## Más guías

- [El orden de dibujo en un juego isométrico](orden-de-dibujo.md)
- [Cómo mostrar a un personaje detrás de una pared](siluetas.md)
- [Día y noche para pixel art](dia-y-noche.md)
