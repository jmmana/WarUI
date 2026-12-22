/**
 * Which view fits a result (columns and rows): KPI, line, bars or table. Pure
 * data logic: importing it brings no chart element and no Lit.
 */
import {
  computeColumnProfile,
  computeNameStem,
  isPreviousName,
  type ColumnProfile,
} from './chart-suggest-columns.js';

/** The most categories a bar chart still shows legibly. */
export const MAX_BAR_CATEGORIES = 30;

export type WarChartView = 'kpi' | 'line' | 'bar' | 'table';

/** A measure and the column with its value in the earlier period. */
export interface WarChartComparison {
  current: number;
  previous: number;
}

export interface WarChartSuggestion {
  /** The recommended view. */
  view: WarChartView;
  /** Other views that make sense; the table is one unless it is `view`. */
  alternatives: WarChartView[];
  /** Index of the column that labels the axis, or `null`. */
  labelColumn: number | null;
  /** Indexes of the measures, without the paired previous-value columns. */
  measureColumns: number[];
  /** The label column is a series of two or more distinct dates. */
  isTimeSeries: boolean;
  comparisons: WarChartComparison[];
  /** Time columns with a single value: context to show, not an axis. */
  contextColumns: number[];
}

/** Pairs previous-value columns with their measure, by name or when only one of each. */
function resolveComparisons(
  columns: readonly string[],
  numeric: number[],
): WarChartComparison[] {
  const previous = numeric.filter((index) => isPreviousName(columns[index]!));
  const current = numeric.filter((index) => !previous.includes(index));
  const pairs: WarChartComparison[] = [];
  const isFree = (index: number) => !pairs.some((pair) => pair.current === index);
  for (const before of previous) {
    const stem = computeNameStem(columns[before]!);
    const match = current.find(
      (index) => isFree(index) && computeNameStem(columns[index]!) === stem,
    );
    if (match !== undefined) pairs.push({ current: match, previous: before });
  }
  if (!pairs.length && previous.length === 1 && current.length === 1)
    pairs.push({ current: current[0]!, previous: previous[0]! });
  return pairs;
}

/** A suggestion with the table as view, the starting point of every rule. */
function createSuggestion(
  parts: Partial<WarChartSuggestion> = {},
): WarChartSuggestion {
  return {
    view: 'table',
    alternatives: [],
    labelColumn: null,
    measureColumns: [],
    isTimeSeries: false,
    comparisons: [],
    contextColumns: [],
    ...parts,
  };
}

/** One row: a KPI when it holds one measure and, at most, dates as context. */
function resolveSingleRow(
  profiles: ColumnProfile[],
  base: WarChartSuggestion,
): WarChartSuggestion {
  const times = profiles.filter((profile) => profile.kind === 'time');
  const paired = base.comparisons.length;
  const isKpi =
    base.measureColumns.length === 1 &&
    1 + paired + times.length === profiles.length;
  if (!isKpi) return base;
  return {
    ...base,
    view: 'kpi',
    alternatives: ['table'],
    contextColumns: times.map((profile) => profile.index),
  };
}

/** Several rows: a line over dates, bars over few categories, else the table. */
function resolveSeries(
  profiles: ColumnProfile[],
  rowCount: number,
  base: WarChartSuggestion,
): WarChartSuggestion {
  if (!base.measureColumns.length) return base;
  const time = profiles.find((p) => p.kind === 'time' && p.distinct > 1);
  if (time)
    return {
      ...base,
      view: 'line',
      alternatives: ['bar', 'table'],
      labelColumn: time.index,
      isTimeSeries: true,
    };
  const category = profiles.find(
    (p) => p.kind === 'category' || (p.kind === 'number' && p.isId),
  );
  if (!category || rowCount > MAX_BAR_CATEGORIES) return base;
  return {
    ...base,
    view: 'bar',
    alternatives: ['line', 'table'],
    labelColumn: category.index,
  };
}

/** Suggests how to show a result; rows are arrays in column order. */
function computeChartSuggestion(
  columns: readonly string[],
  rows: readonly (readonly unknown[])[],
): WarChartSuggestion {
  if (!columns.length || !rows.length) return createSuggestion();
  const profiles = columns.map((name, i) => computeColumnProfile(name, rows, i));
  const numeric = profiles
    .filter((p) => p.kind === 'number' && !p.isId)
    .map((p) => p.index);
  const comparisons = resolveComparisons(columns, numeric);
  const measureColumns = numeric.filter(
    (index) => !comparisons.some((pair) => pair.previous === index),
  );
  const base = createSuggestion({ measureColumns, comparisons });
  if (rows.length === 1) return resolveSingleRow(profiles, base);
  const contextColumns = profiles
    .filter((p) => p.kind === 'time' && p.distinct === 1)
    .map((p) => p.index);
  return resolveSeries(profiles, rows.length, { ...base, contextColumns });
}

export { computeChartSuggestion as suggestChart };
