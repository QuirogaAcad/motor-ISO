import type { Container } from 'pixi.js';

/** Inserción estable: el terreno ya ordenado no se vuelve a ordenar. */
export function ordenarMovil(mundo: Container, movil: Container): void {
  const { children } = mundo, inicio = mundo.getChildIndex(movil), { zIndex } = movil; let indice = inicio;
  while (indice > 0 && children[indice - 1]!.zIndex > zIndex) indice--;
  if (indice === inicio) while (indice + 1 < children.length && children[indice + 1]!.zIndex < zIndex) indice++;
  // De un solo salto: de a un lugar, cada paso movía la lista entera y en un mapa grande tardaba segundos.
  if (indice !== inicio) mundo.setChildIndex(movil, indice);
}
