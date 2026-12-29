# Pack format

[Español](formato-de-pack.md)

A pack is a folder in `public/packs/` with this shape:

```
public/packs/<id>/
  pack.json
  terreno/*.png
  objetos/*.png
  personajes/<id>/*.png
```

`npm run validar` checks the sizes, that no sheet is missing and that there are no half-transparent pixels. Use the `pruebas` pack as a template.

Names are lowercase, without accents and with hyphens. Art is drawn at real size, one pixel per pixel, and each pixel is either opaque or transparent. Light comes from the left: the left face of a block is lighter than the right one.

## Terrain (`terreno`)

| Sheet | Size | What it holds |
| --- | --- | --- |
| `piso` | 256×128 | A 4×4 patch of 64×32 cells. Cell (x, y) is in column x, row y |
| `pisos.<id>.hoja` | 1024×512 | 16 columns, one per corner combination, and 16 rows, one per cell of the patch (`y × 4 + x`) |
| `paredes.<id>` | 128×192 | 4 columns of 32×48. Rows: left even, left odd, right even, right odd |
| `borde` | 128×76 | 4 columns of 32×38. Row 0, left edge; row 1, right edge. Starts 6 pixels above the rim and may hang over the wall |
| `cresta` | 128×48 | 4 columns of 32×24. Row 0, back left rim; row 1, back right rim |
| `sombra` | 128×32 | Two diamonds: shadow from the back left and from the back right |
| `detalles.hoja` | 256×24 | 8 details of 32×24, centered |
| `bloques[].imagen` | 64×64 | A whole cube, with its top and two faces. Its shape is used to cut silhouettes |

The corners of a combination add up: top 1, right 2, bottom 4 and left 8. Combination 0 is empty and 15 is a full cell. In a half-painted cell the edge crosses each side at its midpoint.

Walls are parallelograms: the left one drops 16 pixels from left to right and the right one climbs them. Columns and levels repeat, so they must match each other.

### Blocks (`bloques`)

- `id`: its own number, starting at 1.
- `pared`: which wall dresses it. Without it, its `imagen` is drawn, as in stairs.
- `direccion`: `norte`, `sur`, `este` or `oeste` (north, south, east, west). Turns the block into stairs that climb that way.

### Floors (`pisos`)

- `liquido`: `profundo` (deep) blocks the way; `espeso` (thick) is crossed slowly.
- `velocidad`: share of the normal speed while crossing it, from 0.2 to 1.
- `onda`: color of the ripple around whoever crosses it.

### The rest

- `detalles.enCampo` and `enBorde`: chance of a cell having a detail, in the open and next to an edge.
- `detalles.grupos`: each 4×4 patch of cells uses one group.
- `detalles.juntoAPared`: the ones that show up at the foot of a wall.
- `luzPorAltura`: tint of each level, from the bottom up.

## Props (`objetos`)

| Field | What it is |
| --- | --- |
| `hoja`, `tamano` | Sheet and its exact size |
| `ancla` | Pixel that lands on the center of the cell |
| `huella` | Cells it takes to the east and to the south |
| `alto` | Height for collisions. Two make a block |
| `solido` | Whether it blocks the way |
| `tapa` | Whether it can hide the character. Good for wide, tall props |
| `luz` | Optional: point in the drawing, radius in pixels and color. Turns on when it gets dark |

## Characters (`personajes`)

Each animation is a sheet with eight rows, one per direction, and one column per frame. As seen on screen, the rows are: down, down left, left, up left, up, up right, right and down right.

- `tamano` and `ancla`: frame size and the pixel where the feet rest.
- `quieto` (idle) and `caminar` (walk) are required. `saltar` (jump), `esquivar` (dodge) and `chocar` (crash) are optional: without them, the others are used.
- `marco`: its own size and anchor, when an action does not fit in the common frame.

The first one in the list is the one you control.
