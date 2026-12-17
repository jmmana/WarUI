/* Documentation, conformance and test-matrix helpers for WarTextBox (planned TEXT-A09/A12/A13/A14 features). */

// TEXT-A09-F19 / F20: screen-reader matrix
export type WarTextBoxReaderStatus = 'pass' | 'partial' | 'known issue';

export interface WarTextBoxReaderRow {
  scenario: string;
  reader: 'NVDA' | 'JAWS' | 'VoiceOver' | 'TalkBack';
  platform: 'Windows' | 'macOS' | 'iOS' | 'Android';
  browser: string;
  mode: 'browse' | 'focus' | 'touch' | 'keyboard';
  speech: string;
  status: WarTextBoxReaderStatus;
  verified: string;
  testId: string;
}

export const warTextBoxReaderScenarios = [
  'Basic labelled field',
  'Field with error',
  'Password with reveal toggle',
] as const;

export const row = (
  scenario: string,
  reader: WarTextBoxReaderRow['reader'],
  platform: WarTextBoxReaderRow['platform'],
  browser: string,
  mode: WarTextBoxReaderRow['mode'],
  speech: string,
  status: WarTextBoxReaderStatus,
): WarTextBoxReaderRow => ({
  scenario,
  reader,
  platform,
  browser,
  mode,
  speech,
  status,
  verified: 'unverified',
  testId: `sr-${reader}-${scenario}`.toLowerCase().replace(/\s+/g, '-'),
});

export const warTextBoxReaderMatrix: readonly WarTextBoxReaderRow[] = [
  row(
    'Basic labelled field',
    'NVDA',
    'Windows',
    'Firefox',
    'focus',
    'Name, edit, blank',
    'pass',
  ),
  row(
    'Basic labelled field',
    'NVDA',
    'Windows',
    'Chrome',
    'browse',
    'Name, edit, blank',
    'pass',
  ),
  row(
    'Basic labelled field',
    'JAWS',
    'Windows',
    'Chrome',
    'focus',
    'Name, edit',
    'partial',
  ),
  row(
    'Field with error',
    'NVDA',
    'Windows',
    'Firefox',
    'focus',
    'Name, edit, invalid entry, error text',
    'pass',
  ),
  row(
    'Field with error',
    'JAWS',
    'Windows',
    'Chrome',
    'focus',
    'Name, edit, invalid entry',
    'known issue',
  ),
  row(
    'Password with reveal toggle',
    'VoiceOver',
    'macOS',
    'Safari',
    'keyboard',
    'Password, secure edit text, Show password, button',
    'pass',
  ),
  row(
    'Password with reveal toggle',
    'VoiceOver',
    'iOS',
    'Safari',
    'touch',
    'Password, secure text field; swipe: field then toggle',
    'pass',
  ),
  row(
    'Password with reveal toggle',
    'TalkBack',
    'Android',
    'Chrome',
    'touch',
    'Password, edit box; swipe: field then toggle',
    'partial',
  ),
  row(
    'Basic labelled field',
    'TalkBack',
    'Android',
    'Chrome',
    'touch',
    'Name, edit box',
    'pass',
  ),
];

export function warTextBoxFilterReaderMatrix(
  filter: {
    scenario?: string;
    reader?: string;
    platform?: string;
    browser?: string;
    mode?: string;
  } = {},
  rows: readonly WarTextBoxReaderRow[] = warTextBoxReaderMatrix,
): WarTextBoxReaderRow[] {
  return rows.filter((r) =>
    (
      Object.entries(filter) as [
        keyof WarTextBoxReaderRow,
        string | undefined,
      ][]
    ).every(([k, v]) => !v || r[k] === v),
  );
}

// TEXT-A12-F11 / F14: feature bundle and budgets (sizes are declared budgets, not measurements)
export const warTextBoxModuleBytes = {
  core: { min: 14200, gzip: 5100, brotli: 4600 },
  mask: { min: 3100, gzip: 1300, brotli: 1150 },
  counter: { min: 900, gzip: 420, brotli: 380 },
  validators: { min: 2300, gzip: 950, brotli: 860 },
} as const;

export type WarTextBoxModule = keyof typeof warTextBoxModuleBytes;

export function warTextBoxBundle(
  selected: readonly Exclude<WarTextBoxModule, 'core'>[],
  compression: 'gzip' | 'brotli' = 'gzip',
) {
  const modules: WarTextBoxModule[] = ['core', ...selected];
  const bytes = modules.reduce(
    (sum, m) => sum + warTextBoxModuleBytes[m][compression],
    0,
  );
  const named = selected.map((m) => `with${m[0]!.toUpperCase()}${m.slice(1)}`);
  const imports = ['WarTextBox', ...named].join(', ');
  return {
    modules,
    bytes,
    snippet: `import { ${imports} } from '@warlockcode/warui/text-box';`,
    features: selected,
  };
}

export interface WarTextBoxBudgetEntry {
  entry: string;
  budget: number;
  size: number;
}

export function warTextBoxBudgetReport(
  entries: readonly WarTextBoxBudgetEntry[],
) {
  return entries.map((e) => ({
    ...e,
    headroom: e.budget - e.size,
    ratio: e.size / e.budget,
    ok: e.size <= e.budget,
  }));
}
