import { Container, Rectangle, RenderTexture, Sprite, Texture, type Renderer } from 'pixi.js';
import type { BloqueUbicado } from '../mundo/mapa';
import { empaquetar, medidasPaginas } from './empaquetar';
import { CAPAS, profundidad, proyectar } from './proyeccion';
import type { Vestidor } from './vestidor';
import { crearZonasCercanas, type Rectangulo } from './zonas-cercanas';

/** Lado de una zona de horneado, en celdas, y tamaño máximo de una página, en píxeles. */
const LADO_ZONA = 8, LADO_PAGINA = 2048;
/** Lo que las cornisas y los bordes sobresalen de su bloque, en píxeles. */
const VUELO = 16;

/** Todos los bloques de una zona que comparten orden de dibujo: se dibujan como una sola imagen. */
interface Franja { bloques: { x: number; y: number; z: number }[]; sprite: Sprite }
interface Zona extends Rectangulo { franjas: Map<number, Franja>; paginas: RenderTexture[]; horneada: boolean }

/**
 * El terreno, horneado por zonas. Una franja junta los bloques de la misma profundidad en una textura, así un mapa de
 * miles de piezas se dibuja con un puñado de sprites. Sólo están listas las zonas cercanas a la cámara.
 */
export class Terreno {
  private readonly zonas = new Map<string, Zona>();
  private readonly lista: Zona[] = [];
  private cercanas: ReturnType<typeof crearZonasCercanas> | null = null;

  constructor(private readonly mundo: Container, private readonly renderer: Renderer, private readonly vestidor: Vestidor) {}

  /** Registra un bloque, o un lugar donde después puede haber uno. */
  registrar({ x, y, z }: Omit<BloqueUbicado, 'id'>): void {
    const cual = `${Math.floor(x / LADO_ZONA)},${Math.floor(y / LADO_ZONA)}`, orden = profundidad(x, y, z, CAPAS.terreno), punto = proyectar(x, y, z + 2);
    let zona = this.zonas.get(cual);
    if (!zona) { zona = { franjas: new Map(), paginas: [], horneada: false, minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }; this.zonas.set(cual, zona); this.lista.push(zona); }
    zona.minX = Math.min(zona.minX, punto.x - 32 - VUELO); zona.maxX = Math.max(zona.maxX, punto.x + 32 + VUELO);
    zona.minY = Math.min(zona.minY, punto.y - 16 - VUELO); zona.maxY = Math.max(zona.maxY, punto.y + 48 + VUELO);
    let franja = zona.franjas.get(orden);
    if (!franja) {
      // El sprite queda siempre en su lugar, vacío: al hornear cambia su textura y nunca hay que reordenar el mundo.
      franja = { bloques: [], sprite: new Sprite(Texture.EMPTY) }; franja.sprite.zIndex = orden; franja.sprite.visible = false;
      zona.franjas.set(orden, franja); this.mundo.addChild(franja.sprite);
    }
    franja.bloques.push({ x, y, z });
  }

  /** Hornea lo que se acerca y suelta lo que quedó lejos. */
  acercar(minX: number, minY: number, ancho: number, alto: number): void {
    this.cercanas ??= crearZonasCercanas(this.lista, { hornear: (i) => { this.hornear(this.lista[i]!); }, soltar: (i) => { this.soltar(this.lista[i]!); } });
    this.cercanas.acercar(minX, minY, ancho, alto);
  }

  /** Cuántas zonas están listas y cuánta memoria de video ocupan. */
  get medida(): { zonas: number; total: number; megas: number } {
    const listas = this.lista.filter(({ horneada }) => horneada);
    return { zonas: listas.length, total: this.lista.length, megas: listas.flatMap(({ paginas }) => paginas).reduce((suma, { width, height }) => suma + width * height * 4, 0) / 1048576 };
  }

  /** Vuelve a hornear alrededor de una celda que cambió: también cambian los bordes y las sombras de sus vecinas. */
  rehacer(x: number, y: number): void {
    const cuales = new Set([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => `${Math.floor((x + dx!) / LADO_ZONA)},${Math.floor((y + dy!) / LADO_ZONA)}`));
    for (const cual of cuales) { const zona = this.zonas.get(cual); if (zona?.horneada) { this.soltar(zona); this.hornear(zona); } }
  }

  private hornear(zona: Zona): void {
    const llenas = [...zona.franjas.values()].flatMap((franja) => {
      const contenedor = new Container();
      for (const { x, y, z } of franja.bloques) this.vestidor.vestir(contenedor, x, y, z);
      if (!contenedor.children.length) { contenedor.destroy(); return []; }
      const { minX, minY, maxX, maxY } = contenedor.getLocalBounds();
      return [{ franja, contenedor, x: Math.floor(minX), y: Math.floor(minY), ancho: Math.ceil(maxX) - Math.floor(minX), alto: Math.ceil(maxY) - Math.floor(minY) }];
    });
    const lugares = empaquetar(llenas.map(({ ancho, alto }, id) => ({ id, ancho, alto })), LADO_PAGINA);
    zona.paginas = medidasPaginas(lugares).map(({ ancho, alto }) => {
      const pagina = RenderTexture.create({ width: ancho, height: alto, resolution: 1, antialias: false });
      pagina.source.scaleMode = 'nearest';
      return pagina;
    });
    // Una pasada por página: cada franja se corre a su lugar y se dibujan todas juntas.
    zona.paginas.forEach((pagina, numero) => {
      const hoja = new Container();
      for (const lugar of lugares) if (lugar.pagina === numero) { const { contenedor, x, y } = llenas[lugar.id]!; contenedor.position.set(lugar.x - x, lugar.y - y); hoja.addChild(contenedor); }
      this.renderer.render({ container: hoja, target: pagina, clear: true, clearColor: [0, 0, 0, 0] });
      hoja.destroy({ children: true });
    });
    for (const { id, pagina, x, y, ancho, alto } of lugares) {
      const { franja: { sprite }, x: px, y: py } = llenas[id]!;
      sprite.texture = new Texture({ source: zona.paginas[pagina]!.source, frame: new Rectangle(x, y, ancho, alto) });
      sprite.position.set(px, py); sprite.visible = true;
    }
    zona.horneada = true;
  }

  private soltar(zona: Zona): void {
    for (const { sprite } of zona.franjas.values()) if (sprite.visible) { sprite.texture.destroy(false); sprite.texture = Texture.EMPTY; sprite.visible = false; }
    for (const pagina of zona.paginas) pagina.destroy(true);
    zona.paginas = []; zona.horneada = false;
  }

  liberar(): void { for (const zona of this.lista) this.soltar(zona); }
}
