import type { Size } from './line-chart-types.js';

let uidCounter = 0;

/** Creates the next unique id of a line chart. */
export function createChartUid(): string {
  return `lc${++uidCounter}`;
}

export const DEFAULT_HEIGHT = 320;

export const DEFAULT_WIDTH = 640;

export const LEGEND_HEIGHT = 28;

export const sizeConverter = {
  fromAttribute: (value: string | null): Size | undefined => {
    if (value === null) return undefined;
    const n = Number(value);
    return value.trim() !== '' && Number.isFinite(n)
      ? n
      : value === '100%'
        ? '100%'
        : 'auto';
  },
};

export const jsonConverter = {
  fromAttribute: (value: string | null): unknown => {
    if (!value) return undefined;
    try {
      return JSON.parse(value);
    } catch {
      return undefined;
    }
  },
};

export const DATA_KEYS = [
  'data',
  'series',
  'categoryKey',
  'valueKey',
  'xField',
  'yField',
  'missing',
  'curve',
  'markers',
  'palette',
  'colorAssignment',
  'xAxis',
  'dataOptions',
  'hiddenIds',
  'dataVersion',
  'stroke',
];
