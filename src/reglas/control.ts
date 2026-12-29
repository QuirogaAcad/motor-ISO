/** Cómo se siente el manejo. Las distancias van en celdas, los tiempos en pasos de 1/60 de segundo. */
export interface Control {
  velocidad: number;
}

export const CONTROL: Control = {
  velocidad: 4,
};
