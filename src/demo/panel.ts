import { mandoEnchufado } from '../entrada/mando';
import type { Mapa } from '../mundo/mapa';
import { presentar, textosDe } from './textos';

const elemento = <T extends keyof HTMLElementTagNameMap>(tipo: T, clase = '', texto = ''): HTMLElementTagNameMap[T] => { const uno = document.createElement(tipo); if (clase) uno.className = clase; uno.textContent = texto; return uno; };
const DATOS = ['cuadros', 'reglas', 'vista', 'dibujos', 'zonas', 'video', 'luces', 'lugar', 'golpes', 'mando'] as const;

/** El tablero del banco: elige el mapa, prende y apaga cosas y muestra las medidas. */
export function crearPanel(destino: HTMLElement, mapas: readonly Mapa[], inicial: string, idioma: 'es' | 'en', abrir: (id: string) => Promise<void>): void {
  const textos = textosDe(idioma);
  const panel = elemento('aside', 'panel'), cuerpo = elemento('section'), plegar = elemento('button', 'plegar', '–'), prueba = elemento('p', 'prueba'), elegir = elemento('select');
  plegar.type = 'button'; plegar.setAttribute('aria-label', textos.plegar);
  const doblar = (): void => { const cerrado = panel.toggleAttribute('data-cerrado'); plegar.textContent = cerrado ? '+' : '–'; };
  plegar.addEventListener('click', () => { doblar(); plegar.blur(); });
  // En un teléfono arranca plegado, para que se vea el juego.
  if (window.matchMedia('(max-width: 700px), (max-height: 500px)').matches) doblar();
  elegir.setAttribute('aria-label', textos.mapa);
  for (const mapa of mapas) { const una = elemento('option', '', presentar(mapa, idioma).nombre); una.value = mapa.id; elegir.append(una); }
  elegir.value = inicial;
  const describir = (): void => { const mapa = mapas.find(({ id }) => id === elegir.value); prueba.textContent = mapa ? presentar(mapa, idioma).prueba : ''; };

  const casilla = (texto: string, valor: boolean, alCambiar: (si: boolean) => void): (() => void) => {
    const renglon = elemento('label'), caja = elemento('input'); caja.type = 'checkbox'; caja.checked = valor;
    caja.addEventListener('change', () => { alCambiar(caja.checked); caja.blur(); });
    renglon.append(caja, texto); cuerpo.append(renglon);
    return () => { alCambiar(caja.checked); };
  };
  cuerpo.append(elegir, prueba);
  const aplicar = [
    casilla(textos.siluetas, true, (si) => { window.motor.siluetas = si; }),
    casilla(textos.construir, false, (si) => { window.motor.construir = si; }),
    casilla(textos.dia, false, (si) => { window.motor.pasa = si; }),
  ];
  const renglon = elemento('label', '', textos.hora), hora = elemento('input'); hora.type = 'range'; hora.min = '0'; hora.max = '23.9'; hora.step = '0.1';
  hora.addEventListener('input', () => { window.motor.hora = Number(hora.value); }); hora.addEventListener('change', () => { hora.blur(); });
  const reloj = elemento('span'); renglon.append(hora, reloj); cuerpo.append(renglon);

  const lista = elemento('dl'), valores = new Map(DATOS.map((cual) => { const valor = elemento('dd'); lista.append(elemento('dt', '', textos.datos[cual]), valor); return [cual, valor] as const; }));
  const codigo = elemento('a', 'codigo', textos.codigo); codigo.href = 'https://github.com/QuirogaAcad/motor-ISO'; codigo.target = '_blank'; codigo.rel = 'noopener';
  cuerpo.append(lista, elemento('p', 'teclas', textos.teclas), codigo);
  panel.append(elemento('h1', '', 'motor-ISO'), plegar, cuerpo); destino.append(panel);
  elegir.addEventListener('change', () => { elegir.blur(); describir(); void abrir(elegir.value).then(() => { for (const una of aplicar) una(); const direccion = new URL(window.location.href); direccion.searchParams.set('mapa', elegir.value); window.history.replaceState(null, '', direccion); }); });
  window.addEventListener('keydown', (evento) => { if (evento.code === 'F3') { evento.preventDefault(); panel.hidden = !panel.hidden; } });
  describir();

  const poner = (cual: (typeof DATOS)[number], texto: string): void => { valores.get(cual)!.textContent = texto; };
  let antes = performance.now(), cuadros = window.motor.medidas.cuadros;
  window.setInterval(() => {
    const { medidas, jugador: { personaje: p } } = window.motor, ahora = performance.now(), hechos = medidas.cuadros - cuadros;
    poner('cuadros', `${Math.max(0, Math.round(hechos * 1000 / (ahora - antes)))} ${textos.porSegundo}`); antes = ahora; cuadros = medidas.cuadros;
    poner('reglas', `${medidas.reglasMs.toFixed(2)} ms`); poner('vista', `${medidas.vistaMs.toFixed(2)} ms`); poner('dibujos', String(medidas.dibujos));
    poner('zonas', medidas.zonas); poner('video', `${medidas.megas.toFixed(1)} MB`); poner('luces', String(medidas.luces));
    poner('lugar', `${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)}`); poner('golpes', String(p.golpes));
    poner('mando', mandoEnchufado() ? textos.conectado : textos.desconectado);
    const { hora: cuando } = window.motor; hora.value = String(cuando); reloj.textContent = `${String(Math.floor(cuando)).padStart(2, '0')}:${String(Math.floor(cuando % 1 * 60)).padStart(2, '0')}`;
  }, 400);
}
