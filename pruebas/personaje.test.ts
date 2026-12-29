import { describe, expect, it } from 'vitest';
import { crearEscena } from '../src/mundo/mapa';
import { tiposDe } from '../src/mundo/pack';
import { CONTROL } from '../src/reglas/control';
import { alturaVisible, crearIntencion, crearPersonaje, pasoPersonaje, type Intencion, type Personaje, type Terreno } from '../src/reglas/personaje';
import { mapaDe, pack } from './pack';

const terrenoDe = (alturas: string[], mas: object = {}): Terreno => {
  const { mundo, props: obstaculos } = crearEscena(mapaDe(alturas, mas), pack);
  return { chunk: mundo, tipos: tiposDe(pack), props: obstaculos };
};
/** Repite una intención. Los botones se aprietan sólo en el primer paso. */
function hacer(terreno: Terreno, p: Personaje, pedido: Partial<Intencion>, pasos: number): Personaje {
  for (let i = 0; i < pasos; i++) pasoPersonaje(terreno, p, { ...crearIntencion(), moverX: pedido.moverX ?? 0, moverY: pedido.moverY ?? 0
    , saltar: i === 0 && Boolean(pedido.saltar)
  }, 1 / 60, CONTROL);
  return p;
}
const llano = terrenoDe(Array.from({ length: 5 }, () => '1111111111'));

describe('personaje', () => {
  it('camina a la velocidad de la ficha y no se sale del mapa', () => {
    expect(hacer(llano, crearPersonaje({ x: 1, y: 2, z: 2 }), { moverX: 1 }, 60).x).toBeCloseTo(1 + CONTROL.velocidad);
    expect(hacer(llano, crearPersonaje({ x: 1, y: 2, z: 2 }), { moverX: 1 }, 600).x).toBeCloseTo(9);
  });
  it('salta un bloque pero no dos', () => {
    const uno = hacer(terrenoDe(['1122']), crearPersonaje({ x: 0, y: 0, z: 2 }), {}, 1);
    hacer(terrenoDe(['1122']), uno, { moverX: 1, saltar: true }, 60); expect(uno).toMatchObject({ z: 4, enSuelo: true }); expect(uno.x).toBeGreaterThan(1.5);
    const dos = hacer(terrenoDe(['1133']), crearPersonaje({ x: 0, y: 0, z: 2 }), { moverX: 1, saltar: true }, 60); expect(dos.z).toBe(2); expect(dos.x).toBeLessThanOrEqual(1);
  });
  it('al pasar un borde cae hasta el piso de abajo', () => {
    const p = hacer(terrenoDe(['2211']), crearPersonaje({ x: 0, y: 0, z: 4 }), { moverX: 1 }, 60);
    expect(p).toMatchObject({ z: 2, enSuelo: true }); expect(p.x).toBeGreaterThan(2);
  });
  it('sobre una escalera la altura que se ve cambia de a poco', () => {
    const terreno = terrenoDe(['122'], { escaleras: [{ x: 1, y: 0, hacia: 'este' }] }), ver = (x: number): number => alturaVisible(terreno, { x, y: 0, z: 4, enSuelo: true });
    expect([ver(0.5), ver(1), ver(1.5), ver(2)]).toEqual([2, 3, 4, 4]);
  });
  it('las mismas intenciones siempre terminan igual', () => {
    const correr = (): Personaje => { const p = crearPersonaje({ x: 1, y: 2, z: 2 }); for (let i = 0; i < 300; i++) pasoPersonaje(llano, p, { ...crearIntencion(), moverX: Math.sin(i / 20), moverY: Math.cos(i / 13), saltar: i % 50 === 0 }, 1 / 60, CONTROL); return p; };
    expect(correr()).toEqual(correr());
  });
});
