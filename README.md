<h1 align="center">motor-ISO</h1>

<p align="center">
  Motor isométrico 2.5D para el navegador.<br>
  Mundos por bloques, pixel art nítido y packs de arte que se cambian sin tocar el código.
</p>

<p align="center"><img src="docs/capturas/pista.png" width="100%" alt="La pista de choques"></p>

## Empezar

```bash
npm install
npm run dev
```

Hace falta Node 22 o más nuevo.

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
- **Silueta:** si algo tapa al personaje, igual se ve dónde está.
- **Líquidos:** el agua profunda corta el paso y el aceite te frena.
- **Caminos:** hacés clic y el personaje llega solo. Las patrullas usan lo mismo.
- **Controles:** teclado, ratón, mando y pantalla táctil.
- **Mapas grandes:** sólo se prepara lo que está cerca de la cámara.
- **Terreno editable:** se ponen y se sacan bloques mientras se juega.
- **Día y noche:** las lámparas prenden de a una cuando oscurece.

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
| `escaleras` | Subidas hacia los cuatro lados, saltos y una caída que duele |
| `siluetas` | Paredes y objetos altos que tapan |
| `piletas` | Agua profunda y aceite |
| `laberinto` | Tres patrullas que buscan su camino |
| `pista-grande` | 96×96 celdas y 520 objetos |
| `turno-noche` | Lámparas y cambio de hora |

## Comandos

| Comando | Para qué |
| --- | --- |
| `npm run dev` | Abre el banco de pruebas |
| `npm run build` | Revisa los tipos y arma la versión para publicar |
| `npm run pruebas` | Corre las pruebas |
| `npm run validar` | Revisa packs y mapas |
| `npm run capturas` | Saca las fotos de `docs/capturas/`; la primera vez pide `npx playwright install chromium` |
| `npm run banco` | Mide cuánto tardan las reglas en el mapa más grande |
