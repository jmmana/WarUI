/** Canvas painting; loaded once `renderer` or `backend` asks for more than SVG. */
import type { SparklineHost } from '../sparkline-host.js';

/** Draws the scene on the canvas layer. */
export function renderCanvas(host: SparklineHost): void {
  const canvas = host.renderRoot.querySelector('canvas');
  const context = canvas?.getContext('2d');
  if (!canvas || !context || typeof Path2D !== 'function') return;
  const view = host.ownerDocument.defaultView!;
  const ratio = view.devicePixelRatio || 1;
  canvas.width = Math.round(host.boxWidth * ratio);
  canvas.height = Math.round(host.boxHeight * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  const probe = host.renderRoot.querySelector<HTMLElement>('.probe')!;
  const cache = new Map<string, string>();
  const resolve = (color: string) => {
    let found = cache.get(color);
    if (!found) {
      probe.style.color = color;
      cache.set(color, (found = view.getComputedStyle(probe).color));
    }
    return found;
  };
  const styles = view.getComputedStyle(host);
  const width =
    parseFloat(styles.getPropertyValue('--war-sparkline-stroke-width')) ||
    1.5;
  context.lineJoin = 'round';
  context.lineCap = 'round';
  for (const shape of host.scene.shapes) {
    const path = new Path2D(shape.d);
    if (shape.fill) {
      context.globalAlpha =
        shape.part === 'area' ? 0.2 : shape.part === 'band' ? 0.18 : 1;
      context.fillStyle = resolve(shape.fill);
      context.fill(path);
    }
    if (shape.stroke) {
      context.globalAlpha = 1;
      context.strokeStyle = resolve(shape.stroke);
      context.lineWidth = shape.width ?? width;
      context.setLineDash(
        shape.dash ? shape.dash.split(/[\s,]+/).map(Number) : [],
      );
      context.stroke(path);
    }
  }
}

export { renderCanvas as paint };
