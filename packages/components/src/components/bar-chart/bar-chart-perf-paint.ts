/** Canvas painting of `war-bar-chart` large data. */
import { html, nothing, svg } from 'lit';
import { paintRects, renderWebgl, type Rect } from './bar-chart-canvas.js';
import type { BarShape } from './bar-chart-layout.js';
import type { PerfController } from './bar-chart-perf.js';

/** Renders the canvas layer for the active paint mode. */
export function renderCanvas(c: PerfController) {
  if (c.mode === 'svg') return nothing;
  const g = c.host.geometry;
  const width = c.host.chartWidth;
  const height = g.plot.y + g.plot.height + 40;
  return svg`<foreignObject x="0" y="0" width=${width} height=${height}
    style="pointer-events:none">
    ${
      // A canvas keeps its first context type, so each mode has its own.
      c.mode === 'webgl'
        ? html`<canvas
            class="paint webgl"
            style="width:${width}px;height:${height}px"
          ></canvas>`
        : html`<canvas
            class="paint"
            style="width:${width}px;height:${height}px"
          ></canvas>`
    }
  </foreignObject>`;
}

/** Gets the device pixel ratio capped by the options. */
export function getPixelRatio(c: PerfController): number {
  return Math.min(
    c.perf.maxPixelRatio ?? Infinity,
    c.perf.pixelRatio ?? globalThis.devicePixelRatio ?? 1,
  );
}

/** Converts bar shapes into coloured rectangles. */
export function createRects(c: PerfController, shapes: BarShape[]): Rect[] {
  const probe = document.createElement('span');
  c.host.element.shadowRoot!.append(probe);
  const resolved = new Map<string, string>();
  const rects = shapes.map((shape) => {
    const raw = c.host.color(shape);
    let color = resolved.get(raw);
    if (!color) {
      probe.style.color = raw;
      color = getComputedStyle(probe).color || raw;
      resolved.set(raw, color);
    }
    const { x, y, width, height } = shape;
    return { x, y, width, height, color };
  });
  probe.remove();
  return rects;
}

/** Paints through a worker, returning false when unsupported. */
export function renderOffscreen(
  c: PerfController,
  canvas: HTMLCanvasElement,
  rects: Rect[],
  ratio: number,
  width: number,
  height: number,
): boolean {
  let worker = c.offscreens.get(canvas);
  const message = { rects, ratio, width, height };
  if (!worker) {
    if (!c.capabilities().offscreen || !canvas.transferControlToOffscreen) {
      c.report('offscreen-fallback', { reason: 'unsupported' });
      return false;
    }
    try {
      const url = URL.createObjectURL(
        new Blob(
          [
            `const paint=${paintRects.toString()};let canvas;onmessage=({data:d})=>{if(d.canvas){canvas=d.canvas;return}canvas.width=d.width*d.ratio;canvas.height=d.height*d.ratio;paint(canvas.getContext('2d'),d.rects,d.ratio,d.width,d.height)}`,
          ],
          { type: 'text/javascript' },
        ),
      );
      worker = new Worker(url);
      const offscreen = canvas.transferControlToOffscreen();
      worker.postMessage({ canvas: offscreen }, [offscreen]);
      c.offscreens.set(canvas, worker);
      canvas.dataset.offscreen = 'true';
    } catch (error) {
      c.report('offscreen-fallback', { reason: String(error) });
      return false;
    }
  }
  worker.postMessage(message);
  return true;
}

/** Reports WebGL context loss and restoration once per canvas. */
export function applyContextHooks(
  c: PerfController,
  canvas: HTMLCanvasElement,
): void {
  if (c.lossHooked.has(canvas)) return;
  c.lossHooked.add(canvas);
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    c.report('context-lost', {});
  });
  canvas.addEventListener('webglcontextrestored', () => {
    c.report('context-restored', {});
    c.host.requestUpdate();
  });
}

/** Paints the bar shapes on the canvas layer. */
export function renderShapes(c: PerfController, shapes: BarShape[]): void {
  const canvas =
    c.host.element.shadowRoot?.querySelector<HTMLCanvasElement>('.paint');
  if (!canvas) return;
  const ratio = getPixelRatio(c);
  const width = parseFloat(canvas.style.width);
  const height = parseFloat(canvas.style.height);
  const rects = createRects(c, shapes);
  const key = `${ratio}`;
  if (canvas.dataset.ratio !== key) {
    canvas.dataset.ratio = key;
    c.report('pixel-ratio-change', { ratio });
  }
  if (c.perf.offscreen?.enabled && c.mode === 'canvas') {
    if (renderOffscreen(c, canvas, rects, ratio, width, height)) return;
  }
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  if (c.mode === 'webgl') {
    applyContextHooks(c, canvas);
    const gl = canvas.getContext(
      'webgl2',
      c.perf.webgl,
    ) as WebGL2RenderingContext | null;
    if (gl) renderWebgl(gl, rects, width, height);
    return;
  }
  const context = canvas.getContext('2d');
  if (context) paintRects(context, rects, ratio, width, height);
}
