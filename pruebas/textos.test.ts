import { readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { elegirIdioma, presentar } from '../src/demo/textos';
import { leerMapa } from './pack';

it('elige el idioma pedido y, si no, el del navegador', () => {
  expect(elegirIdioma(null, 'es-UY')).toBe('es'); expect(elegirIdioma(null, 'pt-BR')).toBe('en'); expect(elegirIdioma('es', 'en-US')).toBe('es');
});
it('tiene cada mapa en inglés', () => {
  for (const archivo of readdirSync('mapas')) { const mapa = leerMapa(archivo.replace('.json', '')); expect(presentar(mapa, 'en').prueba, mapa.id).not.toBe(mapa.prueba); expect(presentar(mapa, 'es').nombre).toBe(mapa.nombre); }
});
