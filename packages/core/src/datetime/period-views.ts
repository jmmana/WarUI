export type PickerMode =
  | 'date'
  | 'time'
  | 'datetime'
  | 'month'
  | 'quarter'
  | 'year'
  | 'decade'
  | 'week';

export type ViewName = 'day' | 'month' | 'quarter' | 'year' | 'decade';

export type PeriodValue = 'start' | 'end' | 'range';

export type WeekNumbering = 'iso' | 'us' | 'locale' | 'custom';


export const DAY_MS = 86_400_000;

export const PICKER_MODES: readonly PickerMode[] = [
  'date',
  'time',
  'datetime',
  'month',
  'quarter',
  'year',
  'decade',
  'week',
];


/** Views from the finest to the coarsest that a mode can show. */
export function viewLadder(mode: PickerMode): ViewName[] {
  switch (mode) {
    case 'date':
    case 'datetime':
    case 'week':
      return ['day', 'month', 'year', 'decade'];
    case 'month':
      return ['month', 'year', 'decade'];
    case 'quarter':
      return ['quarter', 'year', 'decade'];
    case 'year':
      return ['year', 'decade'];
    case 'decade':
      return ['decade'];
    case 'time':
      return [];
  }
}


export interface ViewConfig {
  startView?: ViewName;
  minView?: ViewName;
  maxView?: ViewName;
}


/** Resolves the view range. `warnings` lists configuration problems; the result is always usable. */
export function resolveViews(
  mode: PickerMode,
  config: ViewConfig = {},
): {
  minView: ViewName;
  maxView: ViewName;
  startView: ViewName;
  warnings: string[];
} {
  const ladder = viewLadder(mode);
  const first = ladder[0] ?? 'day';
  const last = ladder.at(-1) ?? 'day';
  const warnings: string[] = [];
  const pick = (
    view: ViewName | undefined,
    fallback: ViewName,
    name: string,
  ): ViewName => {
    if (view === undefined) return fallback;
    if (ladder.includes(view)) return view;
    warnings.push(
      `${name}="${view}" is not available in ${mode} mode; using "${fallback}".`,
    );
    return fallback;
  };
  let minView = pick(config.minView, first, 'minView');
  let maxView = pick(config.maxView, last, 'maxView');
  if (ladder.indexOf(minView) > ladder.indexOf(maxView)) {
    warnings.push('minView is coarser than maxView; the defaults are used.');
    minView = first;
    maxView = last;
  }
  let startView = pick(config.startView, minView, 'startView');
  if (
    ladder.indexOf(startView) < ladder.indexOf(minView) ||
    ladder.indexOf(startView) > ladder.indexOf(maxView)
  ) {
    warnings.push(
      `startView="${startView}" lies outside minView..maxView; using "${minView}".`,
    );
    startView = minView;
  }
  return { minView, maxView, startView, warnings };
}


export interface PeriodOptions {
  /** 0 = Sunday … 6 = Saturday. Default 1 (Monday). */
  weekStartsOn?: number;
  /** 1 = January. Quarters shift with it. Default 1. */
  fiscalYearStartMonth?: number;
}
