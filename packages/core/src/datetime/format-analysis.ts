import type { PickerMode } from './period.js';
import { TOKEN } from './format-names.js';

export interface FormatAnalysis {
  finer: string[];
  coarser: string[];
}


const FIELD = {
  year: ['yyyy', 'yy', 'YYYY'],
  month: ['MMMM', 'MMM', 'MM', 'M'],
  day: ['dd', 'd'],
  time: ['HH', 'H', 'hh', 'h', 'mm', 'ss', 'SSS', 'a', 'A'],
  quarter: ['{q}'],
  week: ['ww'],
} as const;


interface ModeRule {
  /** Tokens that are finer than the mode selects. */
  readonly reject?: readonly string[];
  /** Labelled token groups the pattern must contain at least once. */
  readonly need: readonly (readonly [string, readonly string[]])[];
}


const CLOCK = ['HH', 'H', 'hh', 'h'] as const;

const YEAR_RULE: ModeRule = {
  reject: [...FIELD.month, ...FIELD.day, ...FIELD.time, ...FIELD.quarter],
  need: [['year', FIELD.year]],
};

const MODE_RULES: Partial<Record<PickerMode, ModeRule>> = {
  date: {
    reject: FIELD.time,
    need: [['year', FIELD.year], ['month', FIELD.month], ['day', FIELD.day]],
  },
  datetime: {
    need: [
      ['year', FIELD.year],
      ['month', FIELD.month],
      ['day', FIELD.day],
      ['time', CLOCK],
    ],
  },
  time: {
    reject: [...FIELD.year, ...FIELD.month, ...FIELD.day],
    need: [['time', CLOCK]],
  },
  month: {
    reject: [...FIELD.day, ...FIELD.time],
    need: [['year', FIELD.year], ['month', FIELD.month]],
  },
  quarter: {
    reject: [...FIELD.day, ...FIELD.month, ...FIELD.time],
    need: [['year', FIELD.year], ['quarter', FIELD.quarter]],
  },
  year: YEAR_RULE,
  decade: YEAR_RULE,
  week: { reject: FIELD.time, need: [['week', FIELD.week]] },
};


/** Tokens a pattern uses that are finer or coarser than what a mode selects. */
export function analyzeFormat(
  pattern: string,
  mode: PickerMode,
): FormatAnalysis {
  const tokens = new Set<string>();
  pattern.replace(TOKEN, (token, literal: string | undefined) => {
    if (literal === undefined) tokens.add(token);
    return '';
  });
  const finer: string[] = [];
  const coarser: string[] = [];
  const rule = MODE_RULES[mode];
  for (const t of rule?.reject ?? []) if (tokens.has(t)) finer.push(t);
  for (const [label, list] of rule?.need ?? [])
    if (!list.some((t) => tokens.has(t))) coarser.push(label);
  return { finer, coarser };
}
