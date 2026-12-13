import type { GridChartModel } from './chart-adapter-interface.js';

export interface GridChartsPanelConfig {
  readonly position: 'right' | 'bottom';
  readonly charts: readonly {
    id: string;
    type: string;
    valueField: string;
    categoryField: string;
  }[];
}

/** Chart models from the current filtered and grouped rows. */
export function gridPanelCharts(
  rows: readonly Readonly<Record<string, unknown>>[],
  config: GridChartsPanelConfig,
  filter: (row: Readonly<Record<string, unknown>>) => boolean = () => true,
): GridChartModel[] {
  const data = rows.filter(filter);
  return config.charts.map((c) => {
    const sums = new Map<string, number>();
    for (const r of data) {
      const k =
        typeof r[c.categoryField] === 'string'
          ? (r[c.categoryField] as string)
          : '';
      const v = r[c.valueField];
      if (typeof v === 'number') sums.set(k, (sums.get(k) ?? 0) + v);
    }
    return {
      version: 1 as const,
      type: c.type,
      categories: [...sums.keys()],
      series: [{ name: c.valueField, values: [...sums.values()] }],
      axisTitles: {},
    };
  });
}

/** Refresh updates values in place without rebuilding the chart instance. */
export class GridChartsPanel {
  builds = 0;
  refreshes = 0;
  models: GridChartModel[] = [];

  constructor(readonly config: GridChartsPanelConfig) {}

  build(rows: readonly Readonly<Record<string, unknown>>[]): void {
    this.models = gridPanelCharts(rows, this.config);
    this.builds += 1;
  }

  refresh(
    rows: readonly Readonly<Record<string, unknown>>[],
    filter?: (row: Readonly<Record<string, unknown>>) => boolean,
  ): void {
    this.models = gridPanelCharts(rows, this.config, filter);
    this.refreshes += 1;
  }

  saveState(): string {
    return JSON.stringify(this.config);
  }

  static restore(state: string): GridChartsPanel {
    return new GridChartsPanel(JSON.parse(state) as GridChartsPanelConfig);
  }
}
