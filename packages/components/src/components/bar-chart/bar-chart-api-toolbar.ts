// Public methods: toolbar.
import { BarChartApiActions } from './bar-chart-api-actions.js';
import type { WarBarChartMenuTarget, WarBarChartToolState } from './bar-chart-toolbar-types.js';
import { getDirection, getSeriesLabel } from './bar-chart-series-style.js';
import { getRawCategory } from './bar-chart-series-text.js';
import { getChangedAspects } from './bar-chart-data-window.js';
import { getZoomOptions } from './bar-chart-hosts-view.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Public methods: toolbar. */
export class BarChartApiToolbar extends BarChartApiActions {
  /** Orientation on screen, after breakpoints. */
  get plotDirection(): 'vertical' | 'horizontal' {
    const chart = this as unknown as BarChartHost;
    return getDirection(chart);
  }

  get zoomInfo() {
    const chart = this as unknown as BarChartHost;
    const total = chart.allRows.length;
    const view = chart.zoomer.enabled
      ? chart.zoomer.view
      : { start: 0, end: total };
    return { view, total, min: getZoomOptions(chart)?.minSpan ?? 1 };
  }

  setOrientation(value: 'vertical' | 'horizontal'): void {
    const from = this.orientation;
    if (from === value) return;
    this.orientation = value;
    this.emit('orientation-change', { from, to: value });
  }

  toggleDataTable(force = !this.showDataTable): void {
    if (force === this.showDataTable) return;
    this.showDataTable = force;
    this.emit('data-table-toggle', { visible: force });
  }

  setInteractionMode(mode: 'zoomSelect' | 'pan' | undefined): void {
    if (mode === this.interactionMode) return;
    this.interactionMode = mode;
    this.emit('interaction-mode-change', { mode });
  }

  /** True when `resetView` with this scope would change something. */
  viewChanged(scope?: string[]): boolean {
    const chart = this as unknown as BarChartHost;
    return getChangedAspects(chart, scope).length > 0;
  }

  /** Restores the aspects in scope: zoom, orientation, table, series, selection. */
  resetView(scope?: string[]): string[] {
    const chart = this as unknown as BarChartHost;
    const aspects = getChangedAspects(chart, scope);
    if (aspects.includes('zoom')) chart.resetZoom();
    if (aspects.includes('orientation'))
      chart.setOrientation(chart.startOrientation!);
    if (aspects.includes('table')) chart.toggleDataTable(chart.startTable);
    if (aspects.includes('series')) chart.showAllSeries();
    if (aspects.includes('selection')) chart.clearSelection();
    this.emit('view-reset', { aspects });
    return aspects;
  }

  async toggleFullscreen(): Promise<boolean> {
    const chart = this as unknown as BarChartHost;
    const options = typeof this.toolbar === 'object' ? this.toolbar : {};
    const active =
      document.fullscreenElement === chart ||
      chart.hasAttribute('data-fullscreen');
    if (active) {
      if (document.fullscreenElement === chart) await document.exitFullscreen();
      this.removeAttribute('data-fullscreen');
    } else {
      try {
        await chart.requestFullscreen();
        this.setAttribute('data-fullscreen', 'native');
        chart.addEventListener(
          'fullscreenchange',
          () => {
            if (document.fullscreenElement === chart) return;
            this.removeAttribute('data-fullscreen');
            this.requestUpdate();
            this.emit('fullscreen-change', { active: false });
          },
          { once: true },
        );
      } catch {
        if (options.fullscreen?.fallback === 'none') return false;
        this.setAttribute('data-fullscreen', 'overlay');
      }
    }
    this.requestUpdate();
    this.emit('fullscreen-change', { active: !active });
    return !active;
  }

  setToolState(id: string, state: WarBarChartToolState): void {
    this.toolState = {
      ...this.toolState,
      [id]: { ...this.toolState[id], ...state },
    };
  }

  getToolState(id: string): WarBarChartToolState {
    return { ...this.toolState[id] };
  }

  /** Disabled and pressed tools, for a toolbar of your own. */
  getToolbarState() {
    const chart = this as unknown as BarChartHost;
    return chart.tools?.state() ?? {};
  }

  /** Runs a tool as the toolbar would, with its cancellable events. */
  async runTool(id: string): Promise<boolean> {
    const chart = this as unknown as BarChartHost;
    await chart.featuresReady;
    return chart.tools?.run(id) ?? false;
  }

  describeBar(id: string): WarBarChartMenuTarget | undefined {
    const chart = this as unknown as BarChartHost;
    const shape = chart.shapes.find((s) => s.id === id);
    return (
      shape && {
        type: 'bar',
        category: getRawCategory(chart, shape.category),
        series: getSeriesLabel(chart, shape.series),
        value: shape.value,
      }
    );
  }
}
