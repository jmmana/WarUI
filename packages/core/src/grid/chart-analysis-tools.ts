import type { GridChartModel } from './chart-adapter-interface.js';

export interface GridChartAnnotation {
  readonly id: string;
  readonly index: number;
  readonly text: string;
}

export interface GridAnnotatedChart {
  readonly model: GridChartModel;
  readonly annotations: readonly GridChartAnnotation[];
}

/** Annotations are stored in the chart model JSON and restored with it. */
export function gridSerializeAnnotated(chart: GridAnnotatedChart): string {
  return JSON.stringify(chart);
}

export function gridRestoreAnnotated(json: string): GridAnnotatedChart {
  return JSON.parse(json) as GridAnnotatedChart;
}

/** Crosshair: exact values of the nearest point to a normalized x position. */
export function gridCrosshair(
  model: GridChartModel,
  xFraction: number,
): { index: number; category: string; values: Record<string, number | null> } {
  const last = Math.max(0, model.categories.length - 1);
  const index = Math.min(last, Math.max(0, Math.round(xFraction * last)));
  return {
    index,
    category: model.categories[index] ?? '',
    values: Object.fromEntries(
      model.series.map((s) => [s.name, s.values[index] ?? null]),
    ),
  };
}

/** Navigator selection zooms the main chart (and back with null). */
export function gridNavigatorZoom(
  model: GridChartModel,
  range: { from: number; to: number } | null,
): GridChartModel {
  if (!range) return model;
  return {
    ...model,
    categories: model.categories.slice(range.from, range.to + 1),
    series: model.series.map((s) => ({
      ...s,
      values: s.values.slice(range.from, range.to + 1),
    })),
  };
}
