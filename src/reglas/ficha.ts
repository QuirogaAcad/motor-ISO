import { z } from 'zod';

const entero = z.number().int().positive(), punto = z.object({ x: z.number().nonnegative(), y: z.number().nonnegative() }).strict();
const marco = z.object({ ancho: entero, alto: entero, ancla: punto }).strict();
const animacion = z.object({
  hoja: z.string().regex(/^[a-z0-9-]+\.png$/), cuadros: entero, fps: z.number().positive(),
  /** Cuadro propio, cuando la acción no entra en el de la ficha. */
  marco: marco.optional(),
}).strict();

/** Un personaje: ocho filas por hoja, una por dirección, y una hoja por animación. */
export const fichaPersonaje = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/), nombre: z.string().min(1),
  tamano: z.object({ ancho: entero, alto: entero }).strict(),
  /** Píxel del cuadro donde apoya los pies. */
  ancla: punto,
  animaciones: z.object({
    quieto: animacion, caminar: animacion,
    saltar: animacion.optional(),
    esquivar: animacion.optional(), chocar: animacion.optional(),
  }).strict(),
}).strict();
export type FichaPersonaje = z.infer<typeof fichaPersonaje>;
export type Animacion = FichaPersonaje['animaciones']['quieto'];
export type NombreAnimacion = keyof FichaPersonaje['animaciones'];

/** Tamaño y apoyo de los cuadros de una animación: los propios o los de la ficha. */
export const marcoDe = ({ tamano, ancla }: FichaPersonaje, { marco: propio }: Animacion): z.infer<typeof marco> => propio ?? { ...tamano, ancla };
