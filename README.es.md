<p align="center"><img src="docs/capturas/letrero.gif" width="100%" alt="El nombre motor-ISO se construye bloque por bloque mientras los dummies corren alrededor"></p>

<h1 align="center"><img src="public/icono.png" width="40" alt=""> motor-ISO</h1>

<p align="center">
  <b>Hacé juegos isométricos que corren en el navegador.</b><br>
  Mundos de bloques, pixel art nítido y arte que se cambia sin tocar el código.
</p>

<p align="center">
  <a href="https://github.com/QuirogaAcad/motor-ISO/actions/workflows/pruebas.yml"><img src="https://github.com/QuirogaAcad/motor-ISO/actions/workflows/pruebas.yml/badge.svg" alt="Pruebas"></a>
  <img src="https://img.shields.io/badge/TypeScript-1b2130?logo=typescript&logoColor=ffc527" alt="TypeScript">
  <img src="https://img.shields.io/badge/PixiJS_8-1b2130" alt="PixiJS 8">
  <a href="LICENSE"><img src="https://img.shields.io/badge/código-MIT-ffc527?labelColor=1b2130" alt="Código MIT"></a>
</p>

<p align="center">
  <a href="https://quirogaacad.github.io/motor-ISO/"><b>▶ Jugar la demo</b></a> ·
  <a href="#empezar">Empezar</a> ·
  <a href="#qué-hace">Qué hace</a> ·
  <a href="#packs-de-arte">Packs de arte</a> ·
  <a href="docs/como-funciona.md">Cómo funciona</a> ·
  <a href="README.md">English</a>
</p>

El letrero de arriba es un mapa más: lo dibuja el motor, y se puede caminar por arriba y desarmarlo.

## Se prueba a los golpes

Como en toda pista de choques, el que pone la cara es un dummy. Corre, salta, esquiva y se levanta para la próxima.

<p align="center"><img src="docs/capturas/choque.gif" width="100%" alt="Un dummy corre por la pista, esquiva y se estrella contra un muro"></p>

### Nadie se pierde atrás de una pared

La silueta se recorta con la forma exacta de lo que está adelante.

<p align="center"><img src="docs/capturas/siluetas.gif" width="100%" alt="El dummy pasa por atrás de unas paredes y se ve su silueta"></p>

### El terreno se viste solo

Ponés un bloque y se acomodan los bordes, las paredes y las sombras de alrededor.

<p align="center"><img src="docs/capturas/construir.gif" width="100%" alt="Aparecen bloques y el terreno se acomoda"></p>

### Día y noche

Cambia el tono de todo el mundo y las lámparas prenden de a una.

<p align="center"><img src="docs/capturas/dia.gif" width="100%" alt="La tarde se hace noche y se prenden las lámparas"></p>

### Líquidos con cuerpo

El agua profunda corta el paso. En el aceite se camina hundido y despacio.

<p align="center"><img src="docs/capturas/aceite.gif" width="100%" alt="El dummy cruza un charco de aceite"></p>

## Empezar

```bash
git clone https://github.com/QuirogaAcad/motor-ISO.git
cd motor-ISO
npm install
npm run dev
```

Hace falta Node 22 o más nuevo. Para arrancar tu propio juego, usá el botón **Use this template** de GitHub. Se abre la pista de choques: movete con WASD, saltá con Espacio y esquivá con Shift.

## Qué hace

- **Vista isométrica:** celdas de 64×32 píxeles, con altura de verdad.
- **Mundo de bloques:** se apilan, se sacan y se puede caminar por arriba o por abajo.
- **Mapas fáciles de leer:** son archivos de texto donde cada número es la altura de una celda.
- **Arte intercambiable:** cada pack es una carpeta. Cambiás la carpeta y cambia el juego.
- **Terreno que se viste solo:** las paredes, los bordes y las sombras aparecen donde hacen falta.
- **Pisos con bordes redondeados:** asfalto, colchoneta, agua o aceite, con la forma que quieras.
- **Objetos:** se chocan, y se dibujan adelante o atrás según dónde estés.
- **Movimiento parejo:** el juego va a la misma velocidad en una compu rápida y en una lenta.
- **Píxeles nítidos:** se ven del mismo tamaño en cualquier pantalla.
- **Escaleras, saltos y caídas:** y si caés de muy alto, duele.
- **Esquiva:** cruza huecos y, si hay una pared, termina en golpe.
- **Silueta:** si algo tapa al personaje, igual se ve dónde está ([cómo funciona](docs/siluetas.md)).
- **Líquidos:** el agua profunda corta el paso y el aceite te frena.
- **Caminos:** hacés clic y el personaje llega solo. Las patrullas usan lo mismo.
- **Controles:** teclado, ratón, mando y pantalla táctil.
- **Mapas grandes:** sólo se prepara lo que está cerca de la cámara.
- **Terreno editable:** se ponen y se sacan bloques mientras se juega.
- **Día y noche:** las lámparas prenden de a una cuando oscurece.

## Guías

Cómo resuelve el motor algunos problemas comunes, paso a paso y con código para copiar.

- [Bordes redondeados con 16 baldosas](docs/bordes-redondeados.md)
- [El orden de dibujo en un juego isométrico](docs/orden-de-dibujo.md)
- [Cómo mostrar a un personaje detrás de una pared](docs/siluetas.md)
- [Día y noche para pixel art](docs/dia-y-noche.md)

## Controles

| Acción | Teclado y ratón | Mando | Táctil |
| --- | --- | --- | --- |
| Moverse | WASD o flechas | Palanca o cruz | Palanca |
| Saltar | Espacio | A | ▲ |
| Esquivar | Shift o K | B, X, LB o RB | » |
| Ir hasta un lugar | Clic | | |
| Acercar y alejar | Rueda | | |
| Panel de pruebas | F3 | | |

## Mapas de prueba

Se eligen desde el panel o con `?mapa=<id>`.

| Mapa | Qué se prueba |
| --- | --- |
| `pista` | Un poco de todo |
| `letrero` | El nombre del motor, hecho con bloques |
| `escaleras` | Subidas hacia los cuatro lados, saltos y una caída que duele |
| `siluetas` | Paredes y objetos altos que tapan |
| `piletas` | Agua profunda y aceite |
| `laberinto` | Tres patrullas que buscan su camino |
| `pista-grande` | 96×96 celdas y 520 objetos |
| `turno-noche` | Lámparas y cambio de hora |

## Usarlo en un juego

```ts
import { abrirEscena, cargarPack, esquemaMapa } from './src';

const arte = await cargarPack('pruebas');
const mapa = esquemaMapa.parse(await (await fetch('/mapas/mi-mapa.json')).json());
const escena = await abrirEscena(document.querySelector('#escena')!, mapa, arte);
escena.hora = 21;
```

Para elegir otras teclas, pasá un cuarto argumento a `abrirEscena`, por ejemplo `{ saltar: ['KeyJ'] }`. Cada acción usa una lista de valores de `KeyboardEvent.code` (`izquierda`, `derecha`, `arriba`, `abajo`, `saltar` y `esquivar`). Las acciones que no pasás conservan sus teclas; una lista vacía desactiva esa acción del teclado.

## Packs de arte

<p align="center"><img src="docs/capturas/pack.png" width="100%" alt="Las piezas del pack de pruebas: dummy, objetos, pisos, paredes y escaleras"></p>

El código no trae ningún dibujo. Todo lo que se ve sale de una carpeta en `public/packs/`, y cambiarla cambia el juego entero:

```
public/packs/<id>/
  pack.json        bloques, pisos, objetos y personajes
  terreno/         pisos, paredes, bordes, sombras, escaleras
  objetos/         un PNG por objeto
  personajes/      una hoja por animación, en ocho direcciones
```

1. Copiá `public/packs/pruebas` con otro nombre.
2. Cambiá las hojas. Las medidas están en [docs/formato-de-pack.md](docs/formato-de-pack.md).
3. Corré `npm run validar`: avisa qué falta y qué no mide lo que tiene que medir.
4. Abrí `?pack=<id>`.

## Comandos

| Comando | Para qué |
| --- | --- |
| `npm run dev` | Abre el banco de pruebas |
| `npm run build` | Revisa los tipos y arma la versión para publicar |
| `npm run pruebas` | Corre las pruebas |
| `npm run validar` | Revisa packs y mapas |
| `npm run capturas` | Saca las fotos de `docs/capturas/`; la primera vez pide `npx playwright install chromium` |
| `npm run banco` | Mide cuánto tardan las reglas en el mapa más grande |

## Cómo está ordenado

`src/mundo` y `src/reglas` no saben nada de pantallas: se prueban solos. `src/entrada` junta los controles, `src/vista` dibuja y `src/demo` es el banco de pruebas. Más en [docs/como-funciona.md](docs/como-funciona.md).

## Sumarse

¿Encontraste un error, tenés una idea o hiciste un pack? Contalo en [Issues](https://github.com/QuirogaAcad/motor-ISO/issues). Si armás un juego con el motor, también: dan ganas de verlo.

Y si te gustó, una ⭐ ayuda a que lo encuentre más gente.

## Licencia

- **Código:** [MIT](LICENSE).
- **Arte del pack de pruebas, con el dummy incluido:** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es). Se puede usar y modificar, también en juegos que se venden, nombrando a **Gabo, de motor-ISO**.

Otros packs pueden tener su propia licencia.
