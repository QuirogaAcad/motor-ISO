const DURACION_PASO = 1 / 60;
const MAXIMO_PASOS = 4;

export interface RelojFijo {
  avanzar(segundos: number, paso: () => void): number;
  pausar(): void;
  reanudar(): void;
  readonly perdido: number;
}

export function crearRelojFijo(): RelojFijo {
  let acumulado = 0;
  let perdido = 0;
  let pausado = false;
  return {
    avanzar(segundos, paso) {
      if (!Number.isFinite(segundos) || segundos < 0) throw new RangeError('El tiempo transcurrido debe ser finito y no negativo');
      if (pausado) return 0;
      acumulado += segundos;
      let pasos = 0;
      while (acumulado >= DURACION_PASO && pasos < MAXIMO_PASOS) {
        paso();
        acumulado -= DURACION_PASO;
        pasos++;
      }
      if (acumulado >= DURACION_PASO) {
        const sobrante = acumulado % DURACION_PASO;
        perdido += acumulado - sobrante;
        acumulado = sobrante;
      }
      return acumulado / DURACION_PASO;
    },
    pausar() { pausado = true; acumulado = 0; },
    reanudar() { pausado = false; acumulado = 0; },
    get perdido() { return perdido; },
  };
}
