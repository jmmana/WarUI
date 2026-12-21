/** Canvas 2D and instanced WebGL painters, and pointer hit testing. */
import type { BarShape } from './bar-chart-layout.js';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
}

/** Self-contained so a worker can run it on an OffscreenCanvas. */
export function paintRects(
  context: Pick<
    CanvasRenderingContext2D,
    'setTransform' | 'clearRect' | 'fillRect' | 'fillStyle'
  >,
  rects: Rect[],
  ratio: number,
  width: number,
  height: number,
): void {
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  for (const rect of rects) {
    context.fillStyle = rect.color;
    context.fillRect(rect.x, rect.y, rect.width, rect.height);
  }
}

const vertex = `attribute vec2 corner;attribute vec4 rect;attribute vec3 tint;
uniform vec2 size;varying vec3 color;
void main(){vec2 p=(rect.xy+corner*rect.zw)/size*2.0-1.0;
gl_Position=vec4(p.x,-p.y,0,1);color=tint;}`;
const fragment = `precision mediump float;varying vec3 color;
void main(){gl_FragColor=vec4(color,1);}`;

/** `rgb()` or hex text to 0..1 channels. */
export function channels(color: string): [number, number, number] {
  const hex = /^#([0-9a-f]{6})$/i.exec(color)?.[1];
  if (hex)
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [
      number,
      number,
      number,
    ];
  const parts = color.match(/[\d.]+/g)?.map(Number) ?? [];
  return [(parts[0] ?? 0) / 255, (parts[1] ?? 0) / 255, (parts[2] ?? 0) / 255];
}

/** Creates a program with the vertex and fragment shaders attached. */
function createProgram(gl: WebGL2RenderingContext): WebGLProgram {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  return program;
}

/** Uploads data to a buffer and binds it to a named attribute. */
function computeBindAttribute(
  gl: WebGL2RenderingContext,
  program: WebGLProgram,
  name: string,
  size: number,
  data: Float32Array,
  divisor: number,
): void {
  const at = gl.getAttribLocation(program, name);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(at, divisor);
}

/** Draws every bar with one instanced call. Returns false if it cannot. */
export function renderWebgl(
  gl: WebGL2RenderingContext,
  rects: Rect[],
  width: number,
  height: number,
): boolean {
  const program = createProgram(gl);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
  gl.useProgram(program);
  computeBindAttribute(
    gl,
    program,
    'corner',
    2,
    new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]),
    0,
  );
  computeBindAttribute(
    gl,
    program,
    'rect',
    4,
    new Float32Array(rects.flatMap((r) => [r.x, r.y, r.width, r.height])),
    1,
  );
  computeBindAttribute(
    gl,
    program,
    'tint',
    3,
    new Float32Array(rects.flatMap((r) => channels(r.color))),
    1,
  );
  gl.uniform2f(gl.getUniformLocation(program, 'size'), width, height);
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, rects.length);
  return true;
}

/** Binary search by category band, then the bar under the point. */
export function barAt(
  shapes: BarShape[],
  x: number,
  y: number,
  horizontal: boolean,
): BarShape | undefined {
  const along = (s: BarShape) => (horizontal ? s.y : s.x);
  const size = (s: BarShape) => (horizontal ? s.height : s.width);
  const at = horizontal ? y : x;
  const sorted = [...shapes].sort((a, b) => along(a) - along(b));
  let low = 0;
  let high = sorted.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (along(sorted[middle]!) <= at) low = middle + 1;
    else high = middle;
  }
  for (let i = low - 1; i >= 0 && i >= low - 8; i--) {
    const s = sorted[i]!;
    if (
      at <= along(s) + size(s) &&
      x >= s.x &&
      x <= s.x + s.width &&
      y >= s.y &&
      y <= s.y + s.height
    )
      return s;
  }
  return undefined;
}

export { renderWebgl as paintWebgl };
