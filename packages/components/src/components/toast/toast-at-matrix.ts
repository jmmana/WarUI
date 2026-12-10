/** Documented assistive-technology test matrix for WarToast. */

export type WarToastAt =
  'NVDA' | 'JAWS' | 'VoiceOver macOS' | 'VoiceOver iOS' | 'TalkBack';
export type WarToastBrowser = 'Chrome' | 'Firefox' | 'Safari' | 'Edge';

export interface WarToastAtResult {
  at: WarToastAt;
  browser: WarToastBrowser;
  status: 'pass' | 'partial' | 'untested';
  /** ISO date of the last manual verification; empty when untested. */
  verified: string;
  quirks?: string;
}

export interface WarToastAtScenario {
  scenarioId: string;
  featureId: string;
  title: string;
  steps: string[];
  expectedSpeech: string;
  results: WarToastAtResult[];
}

const pairs: [WarToastAt, WarToastBrowser][] = [
  ['NVDA', 'Firefox'],
  ['NVDA', 'Chrome'],
  ['JAWS', 'Chrome'],
  ['JAWS', 'Edge'],
  ['VoiceOver macOS', 'Safari'],
  ['VoiceOver iOS', 'Safari'],
  ['TalkBack', 'Chrome'],
];

/** Every pair starts as untested; a result is only 'pass' after someone verifies it by hand. */
const untested = (): WarToastAtResult[] =>
  pairs.map(([at, browser]) => ({
    at,
    browser,
    status: 'untested',
    verified: '',
  }));

export const toastAtMatrix: readonly WarToastAtScenario[] = [
  {
    scenarioId: 'first-toast',
    featureId: 'TOAS-A07-F01',
    title: 'First toast after page load',
    steps: [
      'Load the page with an eager live region.',
      'Activate "Show first toast".',
    ],
    expectedSpeech: 'The toast text is spoken once.',
    results: untested(),
  },
  {
    scenarioId: 'error-assertive',
    featureId: 'TOAS-A07-F04',
    title: 'Error with severity prefix',
    steps: ['Turn on announce-severity.', 'Show an error toast.'],
    expectedSpeech: '"Error: Upload failed" interrupts the current speech.',
    results: untested(),
  },
  {
    scenarioId: 'burst',
    featureId: 'TOAS-A07-F15',
    title: 'Twenty toasts at once',
    steps: ['Set a minimum gap and a batch threshold.', 'Fire 20 toasts.'],
    expectedSpeech: 'A few messages, then "N new notifications".',
    results: untested(),
  },
  {
    scenarioId: 'touch-focus',
    featureId: 'TOAS-A07-F19',
    title: 'Screen-reader focus pauses the timer',
    steps: [
      'Show a toast with an action.',
      'Move screen-reader focus onto it.',
    ],
    expectedSpeech: 'The toast stays until focus leaves it.',
    results: untested(),
  },
];

/** Rows that match all given filters. */
export function filterMatrix(
  filters: {
    at?: WarToastAt;
    browser?: WarToastBrowser;
    featureId?: string;
  } = {},
): WarToastAtScenario[] {
  return toastAtMatrix
    .filter(
      (s) =>
        filters.featureId === undefined || s.featureId === filters.featureId,
    )
    .map((s) => ({
      ...s,
      results: s.results.filter(
        (r) =>
          (filters.at === undefined || r.at === filters.at) &&
          (filters.browser === undefined || r.browser === filters.browser),
      ),
    }))
    .filter((s) => s.results.length > 0);
}
