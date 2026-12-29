import { Texture } from 'pixi.js';

/** Fuerza de cada escalón, de afuera hacia adentro. */
export const ESCALONES = [0.24, 0.55, 1] as const;
/** Parte del radio que ocupa cada escalón. */
const RADIOS = [1, 0.68, 0.38] as const;

/** Fuerza de la luz en un píxel del halo: tres escalones planos, con un píxel alternado en cada borde. */
export function fuerzaHalo(x: number, y: number, radio: number, aplaste: number): number {
  const lejos = Math.hypot(x, y / aplaste), trama = (Math.floor(x) + Math.floor(y)) % 2 === 0 ? 0 : 2.4;
  let fuerza = 0;
  for (let i = 0; i < RADIOS.length; i++) if (lejos + trama <= radio * RADIOS[i]!) fuerza = ESCALONES[i]!;
  return fuerza;
}

/** Textura blanca del halo: el color se lo da el tinte. Sin suavizado, para que se vea como píxeles del dibujo. */
export function crearTexturaHalo(radio: number, aplaste: number): Texture {
  const lienzo = document.createElement('canvas'), alto = Math.ceil(radio * aplaste);
  lienzo.width = radio * 2; lienzo.height = alto * 2;
  const dibujo = lienzo.getContext('2d');
  if (!dibujo) throw new Error('No se pudo crear el halo');
  const imagen = dibujo.createImageData(lienzo.width, lienzo.height);
  for (let y = 0; y < lienzo.height; y++) for (let x = 0; x < lienzo.width; x++) {
    const i = (y * lienzo.width + x) * 4;
    imagen.data[i] = imagen.data[i + 1] = imagen.data[i + 2] = 255;
    imagen.data[i + 3] = Math.round(fuerzaHalo(x - radio + 0.5, y - alto + 0.5, radio, aplaste) * 255);
  }
  dibujo.putImageData(imagen, 0, 0);
  const textura = Texture.from(lienzo, true);
  textura.source.scaleMode = 'nearest';
  return textura;
}
