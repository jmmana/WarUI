import { type SVGTemplateResult, svg } from 'lit';
import { clampView } from './radar-math.js';
import { getRadarChartHost } from './radar-chart-host.js';
import { RadarChartBaseDraw } from './radar-chart-base-draw.js';

/** Zoom and pan of the radar chart. */
export abstract class RadarChartBaseView extends RadarChartBaseDraw {
  /** The drawing with the current zoom and pan applied. */
  private view(out: SVGTemplateResult[]): SVGTemplateResult[] {
    const host = getRadarChartHost(this);
    const [width, height] = host.plot;
    const { zoom, pan } = clampView(host.zoom, host.pan, width, height);
    if (zoom === 1) return out;
    const x = (width * (1 - zoom)) / 2 + pan[0];
    const y = (height * (1 - zoom)) / 2 + pan[1];
    return [
      svg`<g part="view" transform="translate(${x} ${y}) scale(${zoom})">${out}</g>`,
    ];
  }


  /** Zooms in or out, keeping the view inside the drawing. */
  zoomTo(zoom: number): void {
    const host = getRadarChartHost(this);
    const next = clampView(zoom, host.pan, host.plot[0], host.plot[1]);
    host.zoom = next.zoom;
    host.pan = next.pan;
    this.emit('zoom-change', { zoom: next.zoom, pan: next.pan });
  }


  /** Moves the view by pixels; works when zoomed in. */
  panBy(dx: number, dy: number): void {
    const host = getRadarChartHost(this);
    const next = clampView(
      host.zoom,
      [host.pan[0] + dx, host.pan[1] + dy],
      host.plot[0],
      host.plot[1],
    );
    host.pan = next.pan;
    this.emit('zoom-change', { zoom: next.zoom, pan: next.pan });
  }


  /** Back to the whole chart. */
  resetView(): void {
    const host = getRadarChartHost(this);
    host.zoom = 1;
    host.pan = [0, 0];
    this.emit('zoom-change', { zoom: 1, pan: [0, 0] });
  }


  private readonly zoomKey = (event: KeyboardEvent): void => {
    const host = getRadarChartHost(this);
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === '+' || event.key === '=') this.zoomTo(host.zoom * 1.5);
    else if (event.key === '-') this.zoomTo(host.zoom / 1.5);
    else if (event.key === '0') this.resetView();
    else if (event.shiftKey && event.key.startsWith('Arrow')) {
      const step = 40;
      const by: Record<string, [number, number]> = {
        ArrowLeft: [step, 0],
        ArrowRight: [-step, 0],
        ArrowUp: [0, step],
        ArrowDown: [0, -step],
      };
      this.panBy(...by[event.key]!);
    } else return;
    event.preventDefault();
    event.stopPropagation();
  };
}
