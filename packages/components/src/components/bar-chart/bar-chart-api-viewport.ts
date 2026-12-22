// Public methods: viewport.
import { BarChartApiToolbar } from './bar-chart-api-toolbar.js';
import type { WarBarChartViewport } from './bar-chart-types.js';
import { isMirrored } from './bar-chart-series-text.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Public methods: viewport. */
export class BarChartApiViewport extends BarChartApiToolbar {
  /** True when the reading direction is right to left. */
  get inlineReversed(): boolean {
    const chart = this as unknown as BarChartHost;
    return isMirrored(chart);
  }

  /** Visible window of categories. */
  getViewport(): WarBarChartViewport {
    const chart = this as unknown as BarChartHost;
    return chart.zoomer.view;
  }

  setViewport(view: WarBarChartViewport): void {
    const chart = this as unknown as BarChartHost;
    chart.zoomer.set(view);
  }

  /** Factor above 1 zooms out, below 1 zooms in. */
  zoomBy(factor: number): void {
    const chart = this as unknown as BarChartHost;
    chart.zoomer.by(factor);
  }

  panBy(categories: number): void {
    const chart = this as unknown as BarChartHost;
    chart.zoomer.pan(categories);
  }

  resetZoom(): void {
    const chart = this as unknown as BarChartHost;
    chart.zoomer.reset();
  }

  zoomBack(): void {
    const chart = this as unknown as BarChartHost;
    chart.zoomer.back();
  }

  zoomForward(): void {
    const chart = this as unknown as BarChartHost;
    chart.zoomer.forward();
  }

  /** Opens the children of a category on screen. */
  drillDown(category: string): Promise<boolean> {
    const chart = this as unknown as BarChartHost;
    const row = chart.allRows.find((r) => r.category === category);
    return row ? chart.driller.down(row.datum) : Promise.resolve(false);
  }

  async drillUp(): Promise<boolean> {
    const chart = this as unknown as BarChartHost;
    const moved = chart.driller.to(chart.driller.depth - 1);
    await chart.updateComplete;
    return moved;
  }

  drillTo(depth: number): boolean {
    const chart = this as unknown as BarChartHost;
    return chart.driller.to(depth);
  }

  /** Category names from the root, serialisable for deep links. */
  getDrillPath(): string[] {
    const chart = this as unknown as BarChartHost;
    return chart.driller.path.map((level) => level.name);
  }

  setDrillPath(names: string[]): Promise<void> {
    const chart = this as unknown as BarChartHost;
    return chart.driller.open(names);
  }

  clearDrillCache(): void {
    const chart = this as unknown as BarChartHost;
    chart.driller.invalidate();
  }
}
