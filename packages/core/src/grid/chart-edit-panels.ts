import type { GridChartModel } from './chart-adapter-interface.js';

export type GridChartPanel = 'type' | 'data' | 'format';

export interface GridChartColumn {
  readonly field: string;
  readonly kind: 'number' | 'text' | 'date';
}

const gridChartTypeNeeds: Readonly<Record<string, 'number' | 'any'>> = {
  bar: 'number',
  line: 'number',
  pie: 'number',
  scatter: 'number',
};

/** The data panel only offers columns compatible with the chart type. */
export function gridCompatibleColumns(
  type: string,
  columns: readonly GridChartColumn[],
): string[] {
  const need = gridChartTypeNeeds[type] ?? 'any';
  return columns
    .filter((c) => need === 'any' || c.kind === 'number')
    .map((c) => c.field);
}

/** Editing session: each panel change updates the model; undo resets the last change. */
export class GridChartEditor {
  private history: GridChartModel[] = [];
  readonly changes: GridChartModel[] = [];

  constructor(
    private model: GridChartModel,
    readonly panels: readonly GridChartPanel[] = ['type', 'data', 'format'],
  ) {}

  private commit(next: GridChartModel): void {
    this.history.push(this.model);
    this.model = next;
    this.changes.push(next);
  }

  setType(type: string): void {
    this.commit({ ...this.model, type });
  }

  setAxisTitle(axis: 'x' | 'y', title: string): void {
    this.commit({
      ...this.model,
      axisTitles: { ...this.model.axisTitles, [axis]: title },
    });
  }

  setSeries(
    names: readonly string[],
    data: Readonly<Record<string, readonly number[]>>,
  ): void {
    this.commit({
      ...this.model,
      series: names.map((n) => ({ name: n, values: data[n] ?? [] })),
    });
  }

  undo(): void {
    const prev = this.history.pop();
    if (prev) this.model = prev;
  }

  get current(): GridChartModel {
    return this.model;
  }
}
