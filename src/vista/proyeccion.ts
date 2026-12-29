/** Medio ancho y medio alto del rombo de una celda, y lo que sube cada altura, en píxeles. */
export const MEDIO_ANCHO = 32, MEDIO_ALTO = 16, ALTURA = 16;

/** Punto de pantalla del centro de una celda. Escribe en `salida` para poder reutilizarla. */
export function proyectar(x: number, y: number, z: number, salida: { x: number; y: number } = { x: 0, y: 0 }): { x: number; y: number } {
  salida.x = (x - y) * MEDIO_ANCHO;
  salida.y = (x + y) * MEDIO_ALTO - z * ALTURA;
  return salida;
}

/** Inversa de `proyectar` para una altura fija. */
export function desproyectar(xPantalla: number, yPantalla: number, z: number, salida: { x: number; y: number } = { x: 0, y: 0 }): { x: number; y: number } {
  const diagonal = (yPantalla + z * ALTURA) / (MEDIO_ALTO * 2), diferencia = xPantalla / (MEDIO_ANCHO * 2);
  salida.x = diagonal + diferencia;
  salida.y = diagonal - diferencia;
  return salida;
}

/** Orden relativo entre elementos con la misma posición y altura. */
export const CAPAS = { terreno: 0, sombra: 1, props: 2, entidades: 3, efectos: 4 } as const;

/** Orden de dibujo: primero lo de atrás, después lo de abajo. */
export function profundidad(x: number, y: number, z: number, capa: number): number {
  return (x + y) * 1000 + z * 10 + capa;
}
