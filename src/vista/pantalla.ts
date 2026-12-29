export interface Encuadre { /** Píxeles reales por cada píxel del dibujo. */ escala: number; ancho: number; alto: number }
/** Alto interno que se busca, y lo mínimo que se muestra. */
const ALTO_BUSCADO = 400, MINIMO = { ancho: 320, alto: 200 };

/**
 * Cuánto agrandar el píxel y cuánto mundo mostrar para llenar la pantalla, en píxeles reales. La escala siempre es
 * entera: así todos los píxeles miden lo mismo. `ajuste` es lo que se pidió de más o de menos.
 */
export function encuadrar(anchoReal: number, altoReal: number, ajuste = 0): Encuadre {
  if (!(anchoReal > 0) || !(altoReal > 0)) throw new RangeError('Dimensiones inválidas');
  const tope = Math.max(1, Math.floor(Math.min(anchoReal / MINIMO.ancho, altoReal / MINIMO.alto)));
  const escala = Math.min(tope, Math.max(1, Math.round(altoReal / ALTO_BUSCADO) + ajuste));
  // Par, para que el centro caiga en un píxel entero.
  const par = (medida: number): number => Math.max(2, Math.floor(medida / escala / 2) * 2);
  return { escala, ancho: par(anchoReal), alto: par(altoReal) };
}

export interface Pantalla {
  readonly actual: Encuadre;
  /** Acerca o aleja un paso. */
  acercar(pasos: number): void;
  destruir(): void;
}

/** Mide la ventana y avisa cuando cambia. El lienzo se dibuja chico y lo agranda la página, sin suavizar. */
export function crearPantalla(lienzo: HTMLCanvasElement, alCambiar: (encuadre: Encuadre) => void): Pantalla {
  let ajuste = 0, actual = medir();
  function medir(): Encuadre { const densidad = window.devicePixelRatio || 1; return encuadrar(Math.round(window.innerWidth * densidad), Math.round(window.innerHeight * densidad), ajuste); }
  function aplicar(): void {
    actual = medir(); alCambiar(actual);
    const densidad = window.devicePixelRatio || 1;
    lienzo.style.width = `${actual.ancho * actual.escala / densidad}px`; lienzo.style.height = `${actual.alto * actual.escala / densidad}px`;
  }
  window.addEventListener('resize', aplicar); aplicar();
  return {
    get actual() { return actual; },
    acercar(pasos) { const antes = actual.escala, previo = ajuste; ajuste += pasos; if (medir().escala === antes) ajuste = previo; else aplicar(); },
    destruir() { window.removeEventListener('resize', aplicar); },
  };
}
