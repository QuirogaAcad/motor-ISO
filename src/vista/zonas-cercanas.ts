export interface Rectangulo { minX: number; minY: number; maxX: number; maxY: number }
export interface AccionesZona { hornear(cual: number): void; soltar(cual: number): void }

/** Cuánto antes de verse se hornea una zona y cuánto después se suelta, en puntos. La diferencia evita rehacerla al ir y volver. */
export const ANTES = 224, DESPUES = 416;

const distancia = ({ minX, minY, maxX, maxY }: Rectangulo, x: number, y: number, ancho: number, alto: number): number => Math.max(minX - (x + ancho), x - maxX, minY - (y + alto), y - maxY);

/** Decide qué zonas del terreno están listas. Lo que ya se ve se hornea en el momento; lo que se acerca, de a una por cuadro. */
export function crearZonasCercanas(zonas: readonly Rectangulo[], { hornear, soltar }: AccionesZona): { acercar(minX: number, minY: number, ancho: number, alto: number): void; readonly listas: number } {
  const lista = new Uint8Array(zonas.length); let listas = 0, primera = true;
  return {
    get listas() { return listas; },
    acercar(minX, minY, ancho, alto) {
      let proxima = -1, menor = ANTES;
      for (let i = 0; i < zonas.length; i++) {
        const lejos = distancia(zonas[i]!, minX, minY, ancho, alto);
        if (lista[i]) { if (lejos > DESPUES) { soltar(i); lista[i] = 0; listas--; } continue; }
        // Al llegar se prepara también el margen: todavía no hay nada moviéndose.
        if (lejos <= (primera ? ANTES : 0)) { hornear(i); lista[i] = 1; listas++; } else if (lejos < menor) { menor = lejos; proxima = i; }
      }
      if (proxima >= 0) { hornear(proxima); lista[proxima] = 1; listas++; }
      primera = false;
    },
  };
}
