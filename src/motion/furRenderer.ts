/**
 * Draws the fur title's three line strips on one canvas, so the fur can move.
 *
 * The render is a still. A second small map marks each stroke's middle (bright)
 * against its hair tips (dark): the tips lean, the middle stays, so the letters
 * keep their shape. The same map grows the fur outwards on arrival.
 */

/** The sprite's geometry in ems of the title: strip width, strip height, line pitch. */
export const FUR = { width: 5.662, strip: 1.1861, pitch: 1.0804, lines: 3 } as const;
export const FUR_HEIGHT = FUR.pitch * (FUR.lines - 1) + FUR.strip;

/** Strokes of the pointer the fur still remembers. */
export const STROKES = 8;

const VERTEX = `#version 300 es
in vec2 p; out vec2 at;
void main(){ at = vec2(p.x, 1.0 - p.y); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uFur, uRoots;
uniform float uLod, uTime, uGrow, uWind;
uniform vec4 uStroke[${STROKES}]; // position in ems, then lean in ems
in vec2 at; out vec4 colour;
const vec2 SIZE = vec2(${FUR.width}, ${FUR_HEIGHT.toFixed(4)});

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
vec2 strip(vec2 em, float line){ return vec2(em.x / SIZE.x, (em.y - line * ${FUR.pitch}) / ${FUR.strip}); }
bool inside(vec2 uv){ return uv.y > 0.0 && uv.y < 1.0 && uv.x > 0.0 && uv.x < 1.0; }
vec2 sheet(vec2 uv, float line){ return vec2(uv.x, (uv.y + line) / ${FUR.lines}.0); }

void main(){
  vec2 em = at * SIZE;
  float tuft = noise(em * 26.0);
  // A slow breath of wind crossing the letters, never the same everywhere.
  float gust = noise(vec2(em.x * 0.55 - uTime * 0.22, em.y * 0.6 + uTime * 0.05)) - 0.5;
  vec2 lean = vec2(gust, 0.35 * (noise(em * 1.3 + uTime * 0.17) - 0.5)) * uWind * (0.5 + tuft);
  vec2 brushed = vec2(0.0);
  for (int i = 0; i < ${STROKES}; i++) {
    vec2 away = em - uStroke[i].xy;
    brushed += uStroke[i].zw * exp(-dot(away, away) / 0.075);
  }
  float force = length(brushed);
  brushed *= min(1.0, 0.055 / max(force, 0.0001));
  lean += brushed * (0.55 + 0.9 * tuft);

  vec4 sum = vec4(0.0);
  for (int i = 0; i < ${FUR.lines}; i++) {
    float line = float(i);
    vec2 uv = strip(em, line);
    if (!inside(uv)) continue;
    float root = texture(uRoots, sheet(uv, line)).r;
    float tip = mix(1.0, 0.14, smoothstep(0.3, 0.75, root));
    vec2 from = strip(em - lean * tip, line);
    if (!inside(from)) continue;
    vec4 fur = textureLod(uFur, sheet(from, line), uLod);
    // Grown from the middle of each stroke out to the tips, line after line.
    float t = clamp(uGrow * 1.9 - line * 0.22 - uv.x * 0.46, 0.0, 1.0);
    t = 1.0 - pow(1.0 - t, 2.4);
    float edge = mix(1.05, -0.25, t);
    fur *= smoothstep(edge, edge + 0.14, root + (tuft - 0.5) * 0.16);
    sum = fur + sum * (1.0 - fur.a);
  }
  // Brushed fur catches the moon, as velvet does.
  float sheen = min(1.0, force / 0.055);
  sum.rgb = mix(sum.rgb, min(sum.rgb * 1.28, vec3(sum.a)) * vec3(0.95, 0.91, 1.0), sheen * 0.75);
  colour = sum;
}`;

export type FurFrame = Readonly<{
  time: number;
  /** 0 bare, 1 fully grown. */
  grow: number;
  /** Wind's lean in ems. */
  wind: number;
  strokes: Float32Array;
}>;

export type FurRenderer = Readonly<{
  draw: (frame: FurFrame) => void;
  resize: () => void;
  destroy: () => void;
}>;

/** Returns null where WebGL 2 is missing; the title then stays a still image. */
export function createFurRenderer(
  canvas: HTMLCanvasElement,
  fur: HTMLImageElement,
  roots: HTMLImageElement,
): FurRenderer | null {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const textures = [fur, roots].map((image, unit) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  });

  const at = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    lod: at("uLod"),
    time: at("uTime"),
    grow: at("uGrow"),
    wind: at("uWind"),
    strokes: at("uStroke"),
  };
  gl.uniform1i(at("uFur"), 0);
  gl.uniform1i(at("uRoots"), 1);

  const resize = () => {
    const ratio = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    gl.viewport(0, 0, canvas.width, canvas.height);
    // A touch sharper than exact, so single hairs stay crisp.
    gl.uniform1f(uniforms.lod, Math.max(0, Math.log2(fur.naturalWidth / canvas.width) - 0.35));
  };
  resize();

  return {
    resize,
    draw: ({ time, grow, wind, strokes }) => {
      gl.uniform1f(uniforms.time, time);
      gl.uniform1f(uniforms.grow, grow);
      gl.uniform1f(uniforms.wind, wind);
      gl.uniform4fv(uniforms.strokes, strokes);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    destroy: () => {
      textures.forEach((texture) => gl.deleteTexture(texture));
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
