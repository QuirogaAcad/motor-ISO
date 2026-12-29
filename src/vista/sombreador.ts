import { GlProgram, Mesh, MeshGeometry, Shader, type Texture } from 'pixi.js';
import type { Ambiente } from '../reglas/dia';

const VERTICE = `
in vec2 aPosition;
in vec2 aUV;
out vec2 vUV;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
void main() {
  gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
  vUV = aUV;
}`;

/** Color de cada píxel del mundo: lo oscuro y lo claro se tiñen distinto y las luces aclaran con su propio tono. */
const FRAGMENTO = `
precision highp float;
in vec2 vUV;
out vec4 finalColor;
uniform sampler2D uMundo;
uniform sampler2D uHalos;
uniform vec3 uSombras;
uniform vec3 uLuces;
uniform float uSaturacion;
uniform vec3 uFijo;
bool igual(vec3 a, vec3 b) { return all(lessThan(abs(a - b), vec3(0.006))); }
void main() {
  vec3 base = texture(uMundo, vUV).rgb;
  if (igual(base, uFijo)) { finalColor = vec4(base, 1.0); return; }
  float claro = dot(base, vec3(0.299, 0.587, 0.114));
  vec3 color = mix(vec3(claro), base, uSaturacion) * mix(uSombras, uLuces, smoothstep(0.05, 0.85, claro));
  vec3 luz = texture(uHalos, vUV).rgb;
  float fuerza = max(luz.r, max(luz.g, luz.b));
  if (fuerza > 0.0) {
    // La luz conserva su color aunque caiga sobre un piso de otro tono: apaga un poco el del piso y lo lleva hacia el suyo.
    vec3 alumbrado = mix(base, vec3(claro), 0.3) * mix(vec3(1.0), luz / fuerza, 0.75) * 1.25;
    color = mix(color, max(color, alumbrado), min(fuerza, 1.0));
  }
  finalColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}`;

export interface PasadaColor { malla: Mesh<MeshGeometry, Shader>; actualizar(ambiente: Ambiente): void; destruir(): void }

/** Rectángulo del tamaño del mundo que lo pinta con la luz del momento. `fijo`: color que nunca se tiñe, el de la silueta. */
export function crearPasadaColor(ancho: number, alto: number, mundo: Texture, halos: Texture, fijo: readonly number[]): PasadaColor {
  const geometry = new MeshGeometry({ positions: new Float32Array([0, 0, ancho, 0, ancho, alto, 0, alto]), uvs: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) });
  const grupo = {
    uSombras: { value: new Float32Array([1, 1, 1]), type: 'vec3<f32>' }, uLuces: { value: new Float32Array([1, 1, 1]), type: 'vec3<f32>' },
    uSaturacion: { value: 1, type: 'f32' }, uFijo: { value: new Float32Array(fijo), type: 'vec3<f32>' },
  } as const;
  const shader = new Shader({ glProgram: GlProgram.from({ vertex: VERTICE, fragment: FRAGMENTO, name: 'luz-del-dia' }), resources: { uMundo: mundo.source, uHalos: halos.source, ambiente: grupo } });
  const malla = new Mesh({ geometry, shader });
  return {
    malla,
    actualizar({ sombras, luces, saturacion }) {
      const { uniforms } = shader.resources.ambiente as { uniforms: { uSombras: Float32Array; uLuces: Float32Array; uSaturacion: number } };
      uniforms.uSombras.set(sombras); uniforms.uLuces.set(luces); uniforms.uSaturacion = saturacion;
    },
    destruir() { malla.destroy(); shader.destroy(); geometry.destroy(); },
  };
}
