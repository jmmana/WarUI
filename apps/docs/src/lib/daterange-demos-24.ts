import {
  checkRangeNodes,
  checkRangeProperty,
  createRangeAnnouncementLog,
  createRangeChecklist,
  createRangeClock,
  createRangeEventTracer,
  createRangeMachine,
  isRangeRtlLocale,
  mirrorRangeKey,
  missingRangeRoles,
  parseRangeReproScript,
  parseRangeText,
  rangeDayLengthHours,
  rangeFixedFormat,
  rangeIrregularDays,
  rangeIsLeapYear,
  rangeKeyboardPath,
  rangeMonthLength,
  rangePointerScript,
  rangeReproScript,
  rangeRenderMode,
  rangeStateMatrix,
  rangeTestId,
  rangeZoneOffsetMinutes,
  runRangeCases,
  selectRangeDates,
  summarizeRangeMatrix,
  typeRangeText,
  withinRangeRenderBudget,
  checkConstraints,
  rangeText,
} from '@warlockcode/warui';
import { toolDemos } from './daterange-tool-demo.js';

const instant = Date.UTC(2024, 6, 1);

export const rows24 = {
  'DATE-A25-F01': [
    'Stable test ids',
    'One convention for every part.',
    () => [
      rangeTestId('cell', '2024-03-11'),
      rangeTestId('input', 'start'),
      rangeTestId('month', 2),
    ],
  ],
  'DATE-A25-F02': [
    'Deterministic clock',
    'Time only moves when you tick.',
    () => {
      const c = createRangeClock('2024-03-15');
      const a = c.today();
      c.tick(86400000);
      return [a, c.today()];
    },
  ],
  'DATE-A25-F03': [
    'Testing-library helpers',
    'Select a range and read it back.',
    () =>
      rangeText(
        selectRangeDates(createRangeMachine(), '2024-03-20', '2024-03-12'),
      ),
  ],
  'DATE-A25-F04': [
    'Pure range-state tests',
    'A fixture table runs against the machine.',
    () =>
      runRangeCases(
        [
          {
            name: 'ordered',
            input: ['2024-03-02', '2024-03-01'],
            expected: { start: '2024-03-01', end: '2024-03-02' },
          },
        ],
        ([a, b]) => selectRangeDates(createRangeMachine(), a!, b!),
      ),
  ],
  'DATE-A25-F05': [
    'Fixed locale and time zone',
    'The same output on any machine.',
    () => [
      rangeFixedFormat('2024-03-15', 'en-US', 'UTC'),
      rangeFixedFormat('2024-03-15', 'de-DE', 'UTC'),
    ],
  ],
  'DATE-A25-F06': [
    'Keyboard interaction suite',
    'A key sequence and the focus path it produces.',
    () =>
      rangeKeyboardPath('2024-03-15', ['ArrowRight', 'ArrowDown', 'ArrowLeft']),
  ],
  'DATE-A25-F07': [
    'Pointer and hover-preview suite',
    'Click, hover, click.',
    () =>
      rangePointerScript(createRangeMachine(), [
        ['click', '2024-03-11'],
        ['hover', '2024-03-14'],
        ['click', '2024-03-14'],
      ]),
  ],
  'DATE-A25-F08': [
    'Automated a11y rule check',
    'Unnamed cells and positive tabindex are flagged.',
    () =>
      checkRangeNodes([
        { role: 'gridcell', label: '11 March' },
        { role: 'gridcell' },
        { role: 'button', label: 'Next', tabindex: 2 },
      ]),
  ],
  'DATE-A25-F09': [
    'Role-based query coverage',
    'Required roles that are absent.',
    () =>
      missingRangeRoles(
        ['grid', 'gridcell', 'button', 'dialog'],
        ['grid', 'gridcell', 'button'],
      ),
  ],
  'DATE-A25-F10': [
    'Visual state matrix',
    'Every state combination to snapshot.',
    () =>
      rangeStateMatrix({
        theme: ['light', 'dark'],
        state: ['rest', 'hover', 'focus'],
      }).length,
  ],
  'DATE-A25-F11': [
    'Motion-off deterministic mode',
    'Reduced motion zeroes transitions.',
    () => [
      rangeRenderMode({ reducedMotion: true, forcedColors: false }),
      rangeRenderMode({ reducedMotion: false, forcedColors: false }),
    ],
  ],
  'DATE-A25-F12': [
    'Fake-timer typed input',
    'Typing is scheduled, so a fake clock drives it.',
    () => {
      const seen: string[] = [];
      const queue: [() => void, number][] = [];
      typeRangeText(
        (v) => seen.push(v),
        '2024',
        (cb, ms) => queue.push([cb, ms]),
      );
      queue.sort((a, b) => a[1] - b[1]).forEach(([cb]) => cb());
      return seen;
    },
  ],
  'DATE-A25-F13': [
    'Input parsing fixture table',
    'Accepted and rejected texts.',
    () =>
      [
        '2024-03-11 to 2024-03-14',
        '2024-03-14 - 2024-03-11',
        '2024-03-11',
        '2024-13-01 to 2024-03-14',
      ].map((t) => parseRangeText(t) ?? 'rejected'),
  ],
  'DATE-A25-F14': [
    'DST spring-forward fixture',
    'New York loses an hour on the second Sunday of March.',
    () => ({
      day: rangeDayLengthHours('America/New_York', '2024-03-10'),
      irregular: rangeIrregularDays('America/New_York', '2024-03-01'),
    }),
  ],
  'DATE-A25-F15': [
    'DST fall-back fixture',
    'The November day has 25 hours.',
    () => rangeIrregularDays('America/New_York', '2024-11-01'),
  ],
  'DATE-A25-F16': [
    'Extreme offset zones',
    'Offsets from -11 to +14 hours.',
    () =>
      ['Pacific/Pago_Pago', 'UTC', 'Pacific/Kiritimati'].map(
        (z) => rangeZoneOffsetMinutes(z, instant) / 60,
      ),
  ],
  'DATE-A25-F17': [
    'Calendar boundary fixtures',
    'Leap years and month ends.',
    () => [
      rangeIsLeapYear(2024),
      rangeIsLeapYear(1900),
      rangeIsLeapYear(2000),
      rangeMonthLength(2024, 2),
      rangeMonthLength(2023, 2),
    ],
  ],
  'DATE-A25-F18': [
    'Constraint rules bench',
    'Each rule against a fixture.',
    () =>
      runRangeCases(
        [
          {
            name: 'min',
            input: { start: '2024-03-01', end: '2024-03-02' },
            expected: 'before-min',
          },
        ],
        (r) => checkConstraints(r, { min: '2024-03-05' }),
      ),
  ],
  'DATE-A25-F19': [
    'Announcement capture',
    'Live-region messages in order.',
    () => {
      const l = createRangeAnnouncementLog();
      l.announce('Start date 11 March');
      l.announce('End date 14 March');
      return l.messages;
    },
  ],
  'DATE-A25-F20': [
    'Screen-reader checklist',
    'Tick items and export markdown.',
    () => {
      const c = createRangeChecklist([
        'Grid is announced',
        'Range end is announced',
      ]);
      c.toggle(0);
      return { progress: c.progress(), md: c.markdown() };
    },
  ],
  'DATE-A25-F21': [
    'Cross-browser matrix',
    'Pass counts per browser.',
    () =>
      summarizeRangeMatrix([
        { browser: 'chromium', passed: true },
        { browser: 'firefox', passed: false },
        { browser: 'firefox', passed: true },
      ]),
  ],
  'DATE-A25-F22': [
    'Forced-colors snapshots',
    'The range indicator falls back to an outline.',
    () =>
      rangeRenderMode({ reducedMotion: false, forcedColors: true })
        .rangeIndicator,
  ],
  'DATE-A25-F23': [
    'RTL and locale snapshots',
    'Arrow keys mirror in RTL locales.',
    () => [
      isRangeRtlLocale('ar-EG'),
      mirrorRangeKey('ArrowLeft', true),
      mirrorRangeKey('ArrowLeft', false),
    ],
  ],
  'DATE-A25-F24': [
    'Event contract tracer',
    'Unknown events and reversed ranges are reported.',
    () => {
      const t = createRangeEventTracer(['change', 'commit']);
      t.record('change', { start: '2024-03-01', end: '2024-03-02' });
      t.record('wat', { start: '2024-03-05', end: '2024-03-01' });
      return t.problems;
    },
  ],
  'DATE-A25-F25': [
    'Seeded property tests',
    'Selecting in any order always yields start <= end.',
    () =>
      checkRangeProperty(7, 500, (rand) => {
        const day = () =>
          `2024-03-${String(1 + Math.floor(rand() * 28)).padStart(2, '0')}`;
        const r = selectRangeDates(createRangeMachine(), day(), day());
        return r.start! <= r.end!;
      }),
  ],
  'DATE-A25-F26': [
    'Render performance budget',
    'A render count against its budget.',
    () => [withinRangeRenderBudget(2, 3), withinRangeRenderBudget(9, 3)],
  ],
  'DATE-A25-F27': [
    'Exportable reproduction scripts',
    'Round-trip a script.',
    () => {
      const text = rangeReproScript([
        ['click', '2024-03-11'],
        ['hover', '2024-03-14'],
      ]);
      return { text, back: parseRangeReproScript(text) };
    },
  ],
} satisfies Record<string, [string, string, () => unknown]>;

const built = toolDemos(rows24);
export const rangeDemos24 = built.demos;
export const rangeRuns24 = built.runs;
