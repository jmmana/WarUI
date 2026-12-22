// Public methods: state.
import { BarChartApiExport } from './bar-chart-api-export.js';
import { type DataDiagnostic } from './bar-chart-data.js';
import type { WarBarChartState } from './bar-chart-types.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Public methods: state. */
export class BarChartApiState extends BarChartApiExport {
  /** Everything the user changed, as plain JSON. */
  /** Every rejected raw value of the last data pass: row, field, raw value, reason and action. */
  getDiagnostics(): DataDiagnostic[] {
    const chart = this as unknown as BarChartHost;
    return chart.diagnostics.map((d) => ({ ...d }));
  }

  getState(): WarBarChartState {
    const chart = this as unknown as BarChartHost;
    return {
      viewport: chart.zoomer.enabled ? chart.zoomer.view : undefined,
      drill: chart.getDrillPath(),
      hidden: [...this.hiddenSeries],
      selected: [...this.selectedKeys],
      orientation: this.orientation,
      table: this.showDataTable,
    };
  }

  /** Applies the given slices; the others stay as they are. */
  async setState(state: WarBarChartState): Promise<void> {
    const chart = this as unknown as BarChartHost;
    if (state.orientation) this.orientation = state.orientation;
    if (state.table !== undefined) this.showDataTable = state.table;
    if (state.drill) await chart.setDrillPath(state.drill);
    if (state.hidden) this.hiddenSeries = [...state.hidden];
    if (state.selected) this.selectedKeys = [...state.selected];
    if (state.viewport) this.viewport = { ...state.viewport };
  }

  getPluginHealth() {
    const chart = this as unknown as BarChartHost;
    return chart.runner?.getHealth() ?? [];
  }
}
