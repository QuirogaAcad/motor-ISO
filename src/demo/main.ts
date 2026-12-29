import { Application, Container, Graphics } from 'pixi.js';
import { MEDIO_ALTO, MEDIO_ANCHO, proyectar } from '../vista/proyeccion';

/** Una cuadrícula para comprobar la proyección: 12×12 celdas, con los ejes marcados. */
const LADO = 12, destino = document.querySelector<HTMLElement>('#escena')!, aplicacion = new Application();
await aplicacion.init({ background: '#1b2130', antialias: false, resizeTo: window });
destino.append(aplicacion.canvas);
const mundo = new Container(); aplicacion.stage.addChild(mundo);
for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) {
  const { x: cx, y: cy } = proyectar(x, y, 0), eje = x === 0 || y === 0;
  mundo.addChild(new Graphics().poly([cx, cy - MEDIO_ALTO, cx + MEDIO_ANCHO, cy, cx, cy + MEDIO_ALTO, cx - MEDIO_ANCHO, cy]).fill(eje ? 0xf4c430 : (x + y) % 2 ? 0x8d97a6 : 0x9ba5b3).stroke({ width: 1, color: 0x16181f }));
}
const centro = proyectar((LADO - 1) / 2, (LADO - 1) / 2, 0);
aplicacion.ticker.add(() => { mundo.position.set(Math.round(aplicacion.screen.width / 2 - centro.x), Math.round(aplicacion.screen.height / 2 - centro.y)); });
