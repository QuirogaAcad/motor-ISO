/** Cómo se siente el manejo. Las distancias van en celdas, los tiempos en pasos de 1/60 de segundo. */
export interface Control {
  velocidad: number;
  /** Alturas que sube un salto; un bloque son dos. */
  salto: number;
  /** Desde cuántas alturas una caída termina en golpe. */
  caidaSegura: number;
  alcanceEsquiva: number; pasosEsquiva: number; huecoEsquiva: number;
  pasosChoque: number;
}

export const CONTROL: Control = {
  velocidad: 4,
  salto: 3,
  caidaSegura: 6,
  alcanceEsquiva: 2.5, pasosEsquiva: 18, huecoEsquiva: 1,
  pasosChoque: 60,
};
