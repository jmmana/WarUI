import { GAUGE_CANVAS_THRESHOLD } from './gauge-types.js';
import type { WarGaugePrimitive } from './gauge-canvas.js';
import type * as Canvas from './gauge-canvas.js';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import { nothing, svg } from 'lit';
import { getGaugeHost } from './gauge-host.js';
import { GaugeBaseGeometry } from './gauge-base-geometry.js';

/** Canvas rendering and renderer choice of the gauge. */
export abstract class GaugeBaseCanvas extends GaugeBaseGeometry {
  /** Shapes collected for the canvas while a canvas render is built. */
  private scene: WarGaugePrimitive[] = [];

  private canvasDraw = false;

  private ratioQuery?: MediaQueryList;

  private handleRatioChange = () => this.renderCanvas();


  /** Number of shapes this gauge draws: ticks, labels, ranges, rings and segments. @exception default-path */
  private primitiveCount(): number {
    const host = getGaugeHost(this);
    const { min, max } = host.domain;
    const interval = host.option('majorTickInterval');
    let count = 8 + (host.ranges?.length ?? 0) + (host.rings?.length ?? 0) * 2;
    count += host.option('segments') * 2;
    if (interval && interval > 0) {
      const majors = Math.min(
        201,
        Math.floor((max - min) / interval + 1e-9) + 1,
      );
      const minors = host.option('minorTicksPerInterval') ?? 0;
      count +=
        majors * (1 + minors) + (host.option('showTickLabels') ? majors : 0);
    }
    return count;
  }


  private view = { x: 0, y: 0, width: 1, height: 1 };

  private canvasObserver?: ResizeObserver;

  private observedCanvas?: HTMLCanvasElement;


  /** Paints the collected shapes; also on resize and when the pixel ratio changes. @exception default-path */
  private renderCanvas(): void {
    const canvas = this.renderRoot?.querySelector<HTMLCanvasElement>(
      'canvas[part="canvas"]',
    );
    const win = this.ownerDocument.defaultView;
    if (!canvas || !win) return;
    const ratio = win.devicePixelRatio || 1;
    if (typeof ResizeObserver !== 'undefined') {
      this.canvasObserver ??= new ResizeObserver(() => this.renderCanvas());
      if (this.observedCanvas !== canvas) {
        this.canvasObserver.disconnect();
        this.canvasObserver.observe(canvas);
        this.observedCanvas = canvas;
      }
    }
    handleFeatureCall<typeof Canvas>(this, 'canvas', (feature) =>
      feature.paintGauge(canvas, this.view, this.scene, feature.resolveGaugeColors(this), ratio),
    );
    // Moving the window to another screen changes the ratio: repaint then.
    this.ratioQuery?.removeEventListener('change', this.handleRatioChange);
    this.ratioQuery = win.matchMedia?.(`(resolution: ${ratio}dppx)`);
    this.ratioQuery?.addEventListener('change', this.handleRatioChange, {
      once: true,
    });
  }


  /** The renderer in use now: `auto` promotes to canvas for dense gauges. @exception default-path */
  get activeRenderer(): 'svg' | 'canvas' {
    const host = getGaugeHost(this);
    if (host.renderer === 'canvas') return 'canvas';
    if (host.renderer === 'svg') return 'svg';
    return this.primitiveCount() > GAUGE_CANVAS_THRESHOLD ? 'canvas' : 'svg';
  }


  private path(part: string, d: string, color?: string, extra = '') {
    if (this.canvasDraw) {
      if (d) this.scene.push({ k: 'path', part: `${part} ${extra}`, d, color });
      return nothing;
    }
    return d
      ? svg`<path part=${part} d=${d} style=${color ? `fill:${color}` : nothing} class=${extra || nothing}></path>`
      : nothing;
  }
}
