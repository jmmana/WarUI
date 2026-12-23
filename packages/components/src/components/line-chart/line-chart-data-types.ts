import type { LineIssue, LineSeriesOptions } from './line-chart-core-types.js';

export type LineTransform =
  | {
      type: 'filter';
      fn: (row: Record<string, unknown>, index: number) => boolean;
    }
  | {
      type: 'map';
      fn: (
        row: Record<string, unknown>,
        index: number,
      ) => Record<string, unknown>;
    }
  | { type: 'cumulative'; field: string }
  | { type: 'movingAverage'; field: string; window: number }
  | { type: 'normalize'; field: string };

export interface LineFieldRule {
  type?: 'number' | 'string';
  required?: boolean;
  nullable?: boolean;
  min?: number;
  max?: number;
}

export interface LineDataOptions {
  /** Long-format rows: one series per distinct value of `by`. */
  groupBy?: { by: string; x?: string; y: string };
  /** How text, booleans and locale formatted values become numbers. */
  numbers?: 'strict' | 'loose' | { locale?: string; booleans?: boolean };
  /** Unsorted or repeated categories: sort them, keep input order, or reject the data. */
  xOrder?: 'sort' | 'input' | 'reject';
  /** Keeps only the newest points. */
  maxPoints?: number;
  transforms?: LineTransform[];
  schema?: Record<string, LineFieldRule>;
  /** How a data change is noticed. */
  changeDetection?: 'reference' | 'shallow' | 'version' | 'manual';
  version?: unknown;
  /** Rebase bigint values on their minimum. */
  rebase?: boolean;
  /** Parse x values (ISO text, epoch numbers, Date objects) into ISO date text. */
  time?: { unit?: 'ms' | 's' | 'auto'; withTime?: boolean };
  /** Field that identifies a record across updates. */
  pointKey?: string;
  /** What a source emission does: replace the data or append to it. */
  sourceMode?: 'replace' | 'append';
}

export interface LineInput {
  data: unknown;
  series: LineSeriesOptions[];
  categoryKey: string;
  valueKey: string;
}

export interface LineShaped extends LineInput {
  data: unknown[];
  issues: LineIssue[];
  /** Offsets removed by `rebase`, by field. */
  offsets: Record<string, bigint>;
}
