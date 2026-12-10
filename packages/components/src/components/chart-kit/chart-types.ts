/** Shared types of the radial and point charts built on `WarChartElement`. */

/** Writing mode of the labels and legend. */
export type WarChartWritingMode =
  '' | 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';

export type WarChartTheme = 'auto' | 'light' | 'dark' | 'high-contrast';
export type WarChartLegendPosition =
  'top' | 'bottom' | 'start' | 'end' | 'none';
export type WarChartSelectionMode = 'none' | 'single' | 'multiple';
export type WarChartSort = 'none' | 'asc' | 'desc' | 'label';
export type WarChartTable = 'hidden' | 'visible' | 'toggle';
export type WarChartExportKind = 'svg' | 'png' | 'csv' | 'json';

/** One drawn data item. */
export interface WarChartMark {
  /** Stable identity used by selection, hiding and events. */
  key: string;
  label: string;
  value: number;
  color: string;
  /** Series name when the chart has several. */
  series?: string;
  /** Share of the total, from 0 to 100. */
  percent?: number;
  /** Position of a point chart. */
  x?: number;
  y?: number;
  size?: number;
  /** Records below this one, for drill down. */
  children?: unknown[];
  /** The record the mark was read from. */
  raw: unknown;
}

export interface WarChartThreshold {
  /** Applies to values at or above this one. */
  from: number;
  color: string;
  label?: string;
}

export interface WarChartFrame {
  label: string;
  data: unknown[];
}

export interface WarChartState {
  hidden: string[];
  selected: string[];
  path: string[];
  frame: number;
}

export interface WarChartMessages {
  chart: string;
  loading: string;
  empty: string;
  error: string;
  retry: string;
  featureLoading: string;
  featureError: string;
  zoomIn: string;
  zoomOut: string;
  resetView: string;
  overview: string;
  legend: string;
  showTable: string;
  hideTable: string;
  item: string;
  value: string;
  share: string;
  total: string;
  other: string;
  back: string;
  all: string;
  play: string;
  pause: string;
  frame: string;
  selected: string;
  cleared: string;
  shown: string;
  hidden: string;
  previous: string;
  change: string;
  itemsOne: string;
  itemsOther: string;
}

export interface WarChartItemDetail {
  key: string;
  label: string;
  value: number;
  percent?: number;
  series?: string;
  raw: unknown;
}

export interface WarChartTableData {
  header: string[];
  rows: {
    key: string;
    datum: unknown;
    category: string;
    values: (number | null)[];
  }[];
}
