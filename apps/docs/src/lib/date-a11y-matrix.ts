/**
 * The screen reader test matrix of war-date-time-picker with mode="date" (DATE-A16-F28).
 * Expected texts are what the markup asks a reader to say. Nobody has run the
 * sessions: observed, tester and date stay "not tested yet" until a person does.
 */
import {
  createScreenReaderMatrix,
  type MatrixEntry,
} from '@warlockcode/warui-core';

export const NOT_TESTED = 'not tested yet';
export const MATRIX_VERSION = '2.1.0';

export const READERS = [
  'NVDA with Chrome',
  'NVDA with Firefox',
  'NVDA with Edge',
  'JAWS with Chrome',
  'JAWS with Firefox',
  'JAWS with Edge',
  'VoiceOver with Safari on macOS',
  'VoiceOver on iOS',
  'TalkBack with Chrome',
] as const;

/** P2 functions: postponed, they do not hold the closing of the area. */
export const POSTPONED = ['F22', 'F23', 'F24', 'F25', 'F27'];

/** Code, title, WCAG 2.2 criteria and expected output. */
export const FEATURES: readonly (readonly [string, string, string, string])[] =
  [
    [
      'F01',
      'Field name and description',
      '1.3.1 3.3.2 4.1.2',
      'The label (or `aria-label`, or "Date"), then the hint, the format and the app\'s description; "required" when it is',
    ],
    [
      'F02',
      'Calendar button',
      '2.1.1 4.1.2',
      'A button with the action and the chosen date, collapsed or expanded, opens a dialog',
    ],
    [
      'F03',
      'Dialog',
      '1.3.1 4.1.2',
      'A dialog named by the label and the month; with `modalPopup` the page behind cannot be reached',
    ],
    [
      'F04',
      'Grid',
      '1.3.1',
      'A grid; the weekday\'s full name as the column header; "Week n" as the row header',
    ],
    [
      'F05',
      'Day names',
      '2.5.3 4.1.2',
      'The full date in the word order of the locale, not a bare number',
    ],
    [
      'F06',
      'Grid keys',
      '2.1.1 2.4.3',
      'Arrows, Home, End, Page Up and Page Down read the new day',
    ],
    [
      'F07',
      'Selected and today',
      '1.4.1 4.1.2',
      '"selected" on the chosen day, "current date" on today',
    ],
    [
      'F08',
      'Disabled days',
      '1.4.1 4.1.2',
      '"unavailable" or "dimmed", and the reason when the day can be focused',
    ],
    [
      'F09',
      'Initial focus',
      '2.4.3',
      'The dialog, then the selected day, else today, else the first day that can be picked',
    ],
    ['F10', 'Focus trap', '2.1.2 2.4.3', 'Tab stays in the dialog'],
    [
      'F11',
      'Close',
      '2.1.2 2.4.3',
      'Escape or a pick returns to the button, or to what `restoreFocus` names',
    ],
    ['F12', 'Month changes', '4.1.3', 'The new month and year, once'],
    [
      'F13',
      'Errors',
      '3.3.1 3.3.3 4.1.3',
      'The error when it appears; "invalid" on the field',
    ],
    [
      'F14',
      'Ranges',
      '1.3.1 4.1.3',
      '"range start", "range end", "in range"; the possible end and its length; the confirmed range',
    ],
    ['F15', 'Focus indicator', '2.4.7 2.4.11 1.4.11', 'Visual only'],
    ['F16', 'Non-colour cues', '1.4.1 1.4.3 1.4.11', 'Visual only'],
    ['F17', 'Forced colors', '1.4.11 2.4.7', 'Visual only'],
    [
      'F18',
      'Reduced motion',
      '2.2.2',
      'Announcements and focus do not wait for any animation',
    ],
    [
      'F19',
      'Header buttons',
      '4.1.2 4.1.3',
      '"Previous month" or "Next month", with the month when `navTargetLabels` is on; the limit when at it',
    ],
    [
      'F20',
      'Month and year views',
      '1.3.1 4.1.3',
      'A grid of months or years with rows; the new view is announced',
    ],
    [
      'F21',
      'Targets and dragging',
      '2.5.2 2.5.7 2.5.8',
      'Two activations pick a range',
    ],
    ['F22', 'Inline calendar', '1.3.1', 'A named group with a grid, no dialog'],
    [
      'F23',
      'Typed input',
      '3.3.2 4.1.3',
      'The read date, a warning when day and month could be swapped; spin buttons for segments',
    ],
    [
      'F24',
      'Language and direction',
      '3.1.2 1.3.2',
      'Names and messages in the chosen language; arrows follow the visual direction',
    ],
    ['F25', 'Announcer', '4.1.3', 'What `onAnnounce` returns, or nothing'],
    ['F26', 'Zoom and small screens', '1.4.10 1.4.12', 'A full-screen dialog'],
    [
      'F27',
      'Touch screen readers',
      '1.3.2 2.5.1',
      'Swipe order: header, weekdays, days by row, footer; the escape or back gesture closes',
    ],
  ];

/** Known limits, each with its tracker entry and what to do about it. */
export const KNOWN_ISSUES: Record<string, { issue: number; note: string }> = {
  F03: {
    issue: 1829,
    note: 'axe-core crashes the Firefox page on the modal dialog; audit it in Chromium or WebKit.',
  },
  F08: {
    issue: 1168,
    note: 'A day outside min or max is not focusable by default; set disabledFocusPolicy="focusable".',
  },
  F19: {
    issue: 1168,
    note: 'A header button at its limit leaves the tab order by default; set disabledFocusPolicy="focusable".',
  },
};

export interface DateMatrixEntry extends MatrixEntry {
  readonly feature: string;
  readonly wcag: readonly string[];
  readonly postponed: boolean;
  readonly observed: string;
  readonly tester: string;
  readonly date: string;
  readonly version: string;
  readonly note?: string;
}

export const ENTRIES: readonly DateMatrixEntry[] = FEATURES.flatMap(
  ([feature, title, wcag, expected]) =>
    READERS.map((reader) => {
      const known = KNOWN_ISSUES[feature];
      return {
        feature,
        interaction: `${feature} ${title}`,
        reader,
        expected,
        result: 'untested' as const,
        observed: NOT_TESTED,
        tester: NOT_TESTED,
        date: NOT_TESTED,
        version: MATRIX_VERSION,
        wcag: wcag.split(' '),
        postponed: POSTPONED.includes(feature),
        ...(known ? { issue: `#${known.issue}`, note: known.note } : {}),
      };
    }),
);

export const dateScreenReaderMatrix = createScreenReaderMatrix(ENTRIES);

export interface MatrixFilter {
  reader?: string;
  wcag?: string;
  knownOnly?: boolean;
}

/** The rows that pass the filters; an empty filter keeps everything. */
export function filterDateMatrix({
  reader,
  wcag,
  knownOnly,
}: MatrixFilter): DateMatrixEntry[] {
  return ENTRIES.filter(
    (entry) =>
      (!reader || entry.reader === reader) &&
      (!wcag || entry.wcag.includes(wcag)) &&
      (!knownOnly || entry.issue !== undefined),
  );
}
