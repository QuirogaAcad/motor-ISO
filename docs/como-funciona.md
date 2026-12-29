# Cómo funciona

[English](how-it-works.md)

## Medidas

Una celda es un rombo de 64×32 píxeles y cada altura sube 16. Un bloque ocupa una celda y dos alturas. Un personaje mide una celda y necesita tres alturas libres, así que pasa por debajo de un techo que esté a dos bloques.

```
x en pantalla = (x − y) × 32
y en pantalla = (x + y) × 16 − z × 16
```

El este baja hacia la derecha y el sur hacia la izquierda.

## Orden de dibujo

Todo lo que hay en el mundo es hijo del mismo contenedor y lleva un número: `(x + y) × 1000 + z × 10 + capa`. El mapa se ordena una sola vez, al abrirse. Después, cada cosa que se mueve busca su lugar entre las vecinas, sin volver a ordenar el resto.

Quien camina está entre dos celdas casi siempre. Su número sale de las celdas que toca, salvo que en alguna haya algo que lo tapa.

## Terreno

`vestirBloque` recibe un bloque y sus vecinos y devuelve recortes: pared izquierda y derecha donde no hay nadie al lado, el paño del piso, los pisos pintados, la sombra de lo que está más alto, la cresta de atrás, un detalle cada tanto y el borde de adelante. El azar sale de la posición, así que un mapa siempre se ve igual.

Los pisos pintados se guardan en las esquinas y no en las celdas. Cada celda mira sus cuatro esquinas y eso da un número de 0 a 15: arriba 1, derecha 2, abajo 4, izquierda 8.

## Horneado

Los bloques se agrupan en zonas de 8×8 celdas y, adentro de cada zona, en franjas de igual profundidad. Cada franja se dibuja una vez en una textura y desde ahí es una sola imagen. Sólo están listas las zonas cercanas a la cámara: se hornea una por cuadro mientras se camina y se sueltan las que quedaron lejos. Al poner o sacar un bloque se rehacen su zona y las que toca.

## Siluetas

Cuando algo queda adelante de quien se maneja, su forma opaca se usa para recortar una copia del personaje de un solo color. Por eso los dibujos no pueden tener píxeles medio transparentes.

[Paso a paso, con el código](siluetas.md).

## Reglas

`pasoPersonaje` avanza 1/60 de segundo a partir de una intención: hacia dónde moverse, si saltar y si esquivar. No importa si vino del teclado, del mando o de una ruta. Con las mismas intenciones siempre se llega al mismo lugar.

La esquiva se planea entera antes de empezar: busca el último punto apoyado, cruza huecos de una celda y, si algo sólido la corta antes de tiempo, termina en golpe.

## Noche

De día el mundo se dibuja directo. Cuando oscurece se dibuja primero en una textura, se tiñen distinto lo claro y lo oscuro, y se suman los halos de las lámparas.
