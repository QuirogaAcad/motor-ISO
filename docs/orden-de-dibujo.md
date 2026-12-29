# El orden de dibujo en un juego isométrico

[Read in English](draw-order.md)

![El jugador pasa detrás de bloques y árboles sin que nada se encime mal](capturas/siluetas.gif)

En un juego isométrico, lo que está más cerca se dibuja después. Parece simple hasta que un personaje camina entre dos baldosas y los pies le desaparecen bajo el piso.

Así lo resuelve motor-ISO, con un solo número por cosa. Se puede [probar en la demo](https://quirogaacad.github.io/motor-ISO/).

## La idea

Las celdas con la misma suma `x + y` forman una línea que cruza la pantalla. Todas están igual de lejos. Cuanto más grande la suma, más cerca.

![Una grilla con la suma de x e y en cada celda. La de la izquierda está a medio dibujar y la de la derecha, completa](capturas/orden.png)

Se dibujan los ceros, después los unos, después los dos, y cada bloque tapa lo que tiene atrás.

## 1. Un número para todo

```ts
function depth(x: number, y: number, z: number, layer: number): number {
  return (x + y) * 1000 + z * 10 + layer;
}
```

- `x + y` va primero porque es lo que más importa.
- `z` es la altura. Entre dos bloques de la misma celda, el de arriba va después.
- `layer` desempata en el mismo lugar: piso 0, sombra 1, objetos 2, personajes 3 y efectos 4.

Los saltos grandes evitan que las partes se mezclen. Con esta cuenta, `z` tiene que quedar por debajo de 100.

## 2. Ordenar una sola vez

El mapa no se mueve, así que se ordena al abrirlo y nunca más. En PixiJS el número va en `zIndex`.

Sólo busca lugar lo que se mueve. Se compara con sus vecinos de la lista y se corre lo que haga falta:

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

Primero se busca la posición final y después se mueve una vez. Si se corre de a un lugar, cada paso mueve la lista entera, y en un mapa grande eso tarda segundos.

## 3. El problema de los pies

Un personaje en `x = 13.4` es de la celda 13, pero sus pies ya tocan la 14. Ese piso tiene un número más grande, así que se dibuja encima de los pies.

La solución es darle al personaje el número de la línea siguiente, salvo que ahí haya algo alto que deba taparlo.

```ts
function walkerDepth(x: number, y: number, z: number, covers: (x: number, y: number) => boolean): number {
  const cx = Math.round(x);
  const cy = Math.round(y);
  const ahead = covers(cx + 1, cy) || covers(cx, cy + 1) ? 0 : 1;
  const progress = Math.max(0, Math.min(1, (x + y - cx - cy + 1) / 2));
  return depth(cx + ahead, cy, Math.floor(z), 3) + progress * 0.9;
}
```

`covers` dice si una celda tiene un bloque sólido a la altura del cuerpo. Si lo tiene, el personaje se queda en su línea y la pared lo tapa. `progress` ordena a dos personajes que comparten línea.

## 4. Cosas más grandes que una celda

Un objeto que ocupa varias celdas usa el número de su esquina más cercana: `x + width - 1` e `y + height - 1`.

Sirve para cosas chicas. Con una pared larga puede fallar: alguien parado adelante de la punta más lejana puede quedar dibujado atrás. Lo largo conviene partirlo en pedazos de una celda.

## Para tener en cuenta

- **No ordenes por la `y` de la pantalla.** Algo que está alto tiene una `y` chica y quedaría atrás.
- **Redondeá la posición en pantalla, no la que se usa para ordenar.** Si no, el orden parpadea.
- **Probá los bordes.** Dale la vuelta despacio a un solo bloque, por los cuatro lados. Casi todos los errores aparecen ahí.

## El código de verdad

El número está en [`proyeccion.ts`](../src/vista/proyeccion.ts), los personajes en [`orden-entidades.ts`](../src/vista/orden-entidades.ts) y la inserción en [`orden-moviles.ts`](../src/vista/orden-moviles.ts).

## Más guías

- [Bordes redondeados con 16 baldosas](bordes-redondeados.md)
- [Cómo mostrar a un personaje detrás de una pared](siluetas.md)
- [Día y noche para pixel art](dia-y-noche.md)
