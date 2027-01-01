/** Lo que usa un juego armado con este motor. */
export { esquemaMapa, crearEscena, type Mapa, type Escena } from './mundo/mapa';
export { esquemaPack, type Pack } from './mundo/pack';
export { buscarCamino, type Transicion } from './mundo/rutas';
export { CONTROL, type Control } from './reglas/control';
export { crearIntencion, crearPersonaje, golpear, pasoPersonaje, type Intencion, type Personaje } from './reglas/personaje';
export { cargarPack, type PackCargado } from './vista/cargar-pack';
export { abrirEscena, type EscenaViva } from './vista/escena';
export type { Teclas } from './entrada/teclado';
export { proyectar, desproyectar, profundidad } from './vista/proyeccion';
