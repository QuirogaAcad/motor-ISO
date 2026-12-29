# Formato de un pack

[English](pack-format.md)

Un pack es una carpeta de `public/packs/` con esta forma:

```
public/packs/<id>/
  pack.json
  terreno/*.png
  objetos/*.png
  personajes/<id>/*.png
```

`npm run validar` revisa las medidas, que no falte ninguna hoja y que no haya píxeles medio transparentes. El pack `pruebas` sirve de plantilla.

Los nombres van en minúsculas, sin tildes y con guiones. Los dibujos van a tamaño real, un píxel por píxel, y cada píxel es opaco o transparente. La luz viene de la izquierda: la cara izquierda de los bloques es más clara que la derecha.

## Terreno

| Hoja | Medida | Qué lleva |
| --- | --- | --- |
| `piso` | 256×128 | Paño de 4×4 celdas de 64×32. La celda (x, y) está en la columna x y la fila y |
| `pisos.<id>.hoja` | 1024×512 | 16 columnas, una por combinación de esquinas, y 16 filas, una por celda del paño (`y × 4 + x`) |
| `paredes.<id>` | 128×192 | 4 columnas de 32×48. Filas: izquierda par, izquierda impar, derecha par, derecha impar |
| `borde` | 128×76 | 4 columnas de 32×38. Fila 0, borde izquierdo; fila 1, derecho. Arranca 6 píxeles arriba del canto y puede colgar sobre la pared |
| `cresta` | 128×48 | 4 columnas de 32×24. Fila 0, canto de atrás a la izquierda; fila 1, a la derecha |
| `sombra` | 128×32 | Dos rombos: sombra desde atrás a la izquierda y desde atrás a la derecha |
| `detalles.hoja` | 256×24 | 8 detalles de 32×24, centrados |
| `bloques[].imagen` | 64×64 | Un cubo entero, con techo y dos caras. De acá sale la forma con la que se recortan las siluetas |

Las esquinas de una combinación suman: arriba 1, derecha 2, abajo 4 e izquierda 8. La combinación 0 queda vacía y la 15 es la celda llena. En una celda a medio pintar el borde cruza cada lado por la mitad.

Las paredes son paralelogramos: la izquierda baja 16 píxeles de izquierda a derecha y la derecha los sube. Las columnas y los niveles se repiten, así que tienen que empalmar entre sí.

### Bloques

- `id`: número propio, desde 1.
- `pared`: qué pared lo viste. Sin ella se dibuja su `imagen`, como en las escaleras.
- `direccion`: `norte`, `sur`, `este` u `oeste`. Convierte al bloque en una escalera que sube hacia ese lado.

### Pisos

- `liquido`: `profundo` corta el paso; `espeso` se cruza despacio.
- `velocidad`: a qué parte de la velocidad normal se cruza, de 0.2 a 1.
- `onda`: color de la onda que se abre alrededor de quien lo cruza.

### Lo demás

- `detalles.enCampo` y `enBorde`: probabilidad de que una celda lleve un detalle.
- `detalles.grupos`: cada mancha de 4×4 celdas usa un grupo.
- `detalles.juntoAPared`: los que aparecen al pie de una pared.
- `luzPorAltura`: tinte de cada nivel, de abajo hacia arriba.

## Objetos

| Campo | Qué es |
| --- | --- |
| `hoja`, `tamano` | Dibujo y su medida exacta |
| `ancla` | Píxel que cae en el centro de la celda |
| `huella` | Celdas que ocupa hacia el este y hacia el sur |
| `alto` | Altura para los choques. Dos son un bloque |
| `solido` | Si corta el paso |
| `tapa` | Si puede esconder al personaje. Conviene en objetos anchos y altos |
| `luz` | Opcional: punto del dibujo, radio en píxeles y color. Prende cuando oscurece |

## Personajes

Cada animación es una hoja con ocho filas, una por dirección, y una columna por cuadro. Las filas van, vistas en pantalla: abajo, abajo a la izquierda, izquierda, arriba a la izquierda, arriba, arriba a la derecha, derecha y abajo a la derecha.

- `tamano` y `ancla`: medida del cuadro y píxel donde apoya los pies.
- `quieto` y `caminar` son obligatorias. `saltar`, `esquivar` y `chocar` son opcionales: si faltan se usan las otras.
- `marco`: medida y ancla propias, cuando una acción no entra en el cuadro común.

El primero de la lista es el que se maneja.
