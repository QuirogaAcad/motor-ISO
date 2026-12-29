/** Los textos del banco de pruebas. Los mapas traen los suyos en castellano; acá van en inglés. */
const ES = {
  titulo: 'motor-ISO · banco de pruebas', plegar: 'Plegar el panel', mapa: 'Mapa de prueba', siluetas: 'Siluetas al taparse', construir: 'Construir con el ratón', dia: 'Que pase el día', hora: 'Hora', porSegundo: 'por segundo', codigo: 'Ver el código en GitHub',
  teclas: 'WASD o flechas: moverse · Espacio: saltar · Shift: esquivar (probá contra una pared) · Clic: ir hasta ahí · Rueda: acercar · F3: este panel',
  datos: { cuadros: 'cuadros', reglas: 'reglas', vista: 'vista', dibujos: 'dibujos', zonas: 'zonas', video: 'video', luces: 'luces', lugar: 'lugar', golpes: 'golpes', mando: 'mando' },
  conectado: 'conectado', desconectado: 'desconectado',
};
export type Textos = typeof ES;
const EN: Textos = {
  titulo: 'motor-ISO · test bench', plegar: 'Collapse the panel', mapa: 'Test map', siluetas: 'Silhouettes when hidden', construir: 'Build with the mouse', dia: 'Let the day go by', hora: 'Time', porSegundo: 'per second', codigo: 'See the code on GitHub',
  teclas: 'WASD or arrows: move · Space: jump · Shift: dodge (try it against a wall) · Click: walk there · Wheel: zoom · F3: this panel',
  datos: { cuadros: 'frames', reglas: 'rules', vista: 'view', dibujos: 'draws', zonas: 'zones', video: 'video', luces: 'lights', lugar: 'position', golpes: 'crashes', mando: 'gamepad' },
  conectado: 'connected', desconectado: 'disconnected',
};
const MAPAS_EN: Record<string, { nombre: string; prueba: string }> = {
  pista: { nombre: 'Crash track', prueba: 'A bit of everything. Run at the wall and dodge just before you get there.' },
  letrero: { nombre: 'The sign', prueba: 'The name of the engine, made of blocks. Walk on it or take it apart.' },
  escaleras: { nombre: 'Stairs', prueba: 'Climbs in all four directions, jumps and one fall that hurts.' },
  siluetas: { nombre: 'Silhouettes', prueba: 'Walls and tall props that hide you. Your silhouette stays visible.' },
  piletas: { nombre: 'Pools', prueba: 'Deep water blocks the way. Oil slows you down.' },
  laberinto: { nombre: 'Maze', prueba: 'Three patrols find their own way. Click anywhere to find yours.' },
  'pista-grande': { nombre: 'Big track', prueba: '96×96 cells and 520 props. Only what is near the camera gets prepared.' },
  'turno-noche': { nombre: 'Night shift', prueba: 'It is 21:30. Each lamp turns on in its own time; change the hour from the panel.' },
};

/** `?idioma=es` o `?idioma=en`; si no, el del navegador. */
export function elegirIdioma(pedido: string | null, navegador: string): 'es' | 'en' {
  return (pedido ?? navegador).toLowerCase().startsWith('es') ? 'es' : 'en';
}
export const textosDe = (idioma: 'es' | 'en'): Textos => idioma === 'es' ? ES : EN;
export function presentar({ id, nombre, prueba }: { id: string; nombre: string; prueba: string }, idioma: 'es' | 'en'): { nombre: string; prueba: string } {
  return idioma === 'en' && MAPAS_EN[id] || { nombre, prueba };
}
