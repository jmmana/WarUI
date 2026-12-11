import {
  clampPanes,
  distributeFragment,
  monthGrid,
  snapToStep,
} from '@warlockcode/warui';
import type { Feature } from './datetime-feature.js';

const today = 1710460800000; // 2024-03-15, a Friday
const range = (extra: Record<string, unknown> = {}) => ({
  selection: 'range',
  display: 'popup',
  defaultValue: undefined,
  viewDate: today,
  today,
  ...extra,
});
const limit = (text: string) =>
  `${text} Limit: the helper is real and tested; the panel itself is not rewired to it.`;

export const rangeDemos20: Record<string, Feature> = {
  'DATE-A03-F13': {
    title: 'Paste a single date or a partial value',
    behaviour:
      'Pasting 2025 or 03/2025 into the segmented input fills the matching segments from the focused one.',
    props: range({ inputMode: 'segments' }),
    setup: (h) => {
      for (const f of ['2025', '03/2025', '15', '2025-03-15'])
        h.button(`paste ${f}`, () =>
          h.log(
            `${f} -> ${JSON.stringify(distributeFragment(f, ['month', 'day', 'year'], 0))}`,
          ),
        );
    },
  },
  'DATE-A03-F17': {
    title: 'Segment and half deletion semantics',
    behaviour:
      'Backspace clears the last digit, Delete clears the segment, Ctrl+Backspace clears the half (clearAllShortcut).',
    props: range({
      inputMode: 'segments',
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
    }),
  },
  'DATE-A03-F23': {
    title: 'Mobile virtual keyboard and IME support',
    behaviour:
      'Segments expose a numeric input mode and the enter key hint you choose.',
    props: range({
      inputMode: 'segments',
      inputModeHint: 'numeric',
      enterKeyHint: 'next',
    }),
  },
  'DATE-A03-F28': {
    title: 'Segment step and range customization',
    behaviour:
      'Typed minutes snap to the step by the chosen policy; reject refuses off-step values with a parse error.',
    props: range({
      inputMode: 'segments',
      snapTypedToStep: 'reject',
      minuteStep: 15,
    }),
    setup: (h) => {
      for (const b of ['nearest', 'floor', 'reject'] as const)
        h.button(`07 and 44 with ${b}`, () =>
          h.log(`${b}: ${snapToStep(7, 15, b)} ${snapToStep(44, 15, b)}`),
        );
    },
  },
  'DATE-A04-F19': {
    title: 'Screen reader range semantics',
    behaviour:
      'Announcements are mirrored in the live region when the range changes.',
    props: range({
      rangeAnnouncements: true,
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
    }),
  },
  'DATE-A04-F23': {
    title: 'Time zone and DST-safe grid generation',
    behaviour: limit(
      'March 2024 computed as calendar dates: no duplicate or missing day.',
    ),
    props: range({ timeZone: 'America/New_York' }),
    setup: (h) => {
      const g = monthGrid(2024, 3);
      h.log(
        `${g.length} cells, ${new Set(g).size} unique, ${g[0]}..${g.at(-1)}`,
      );
    },
  },
  'DATE-A05-F05': {
    title: 'Independent (unlinked) month panes',
    behaviour: limit('The left pane can never pass the right pane.'),
    props: range({ numberOfMonths: 2 }),
    setup: (h) =>
      h.button('left to the right pane month', () =>
        h.log(JSON.stringify(clampPanes({ left: 3, right: 3 }, 'left', false))),
      ),
  },
  'DATE-A05-F17': {
    title: 'Stable view during range selection',
    behaviour:
      'With shiftOnSelect start-to-first-pane, starting a range in the right pane moves that month to the first pane; fires before-commit on completion.',
    props: range({
      numberOfMonths: 2,
      shiftOnSelect: 'start-to-first-pane',
    }),
  },
  'DATE-A05-F20': {
    title: 'Continuous vertical scrolling mode',
    behaviour:
      'Months render in one scrollable column; scroll to change the visible month and select across them.',
    props: range({ scrollMode: true, scrollMonths: 24 }),
  },
  'DATE-A05-F21': {
    title: 'Virtualized and infinite month list',
    behaviour:
      'Only months near the viewport render days; infiniteScroll adds a year when the end nears.',
    props: range({
      scrollMode: true,
      scrollMonths: 120,
      virtualize: true,
      overscanMonths: 1,
      infiniteScroll: true,
    }),
  },
  'DATE-A05-F22': {
    title: 'Sticky month headers and scroll-to-month in continuous mode',
    behaviour:
      'Month headers stick to the top while scrolling; scrollToMonth() jumps to a month.',
    props: range({
      scrollMode: true,
      scrollMonths: 24,
      stickyMonthHeaders: true,
      scrollBehavior: 'smooth',
    }),
    setup: (h) =>
      h.button('scroll to June 2024', () => h.el.scrollToMonth('2024-06-01')),
  },
  'DATE-A05-F26': {
    title: 'Custom navigation and caption templates',
    behaviour: limit('Parts keep behaviour and ARIA; style them with ::part.'),
    props: range({ numberOfMonths: 2 }),
  },
  'DATE-A02-F17': {
    title: 'Temporal adapter (PlainDate / ZonedDateTime)',
    behaviour: limit('Values are ISO days, which Temporal.PlainDate parses.'),
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
    }),
  },
  'DATE-A02-F18': {
    title: 'Third-party library adapters',
    behaviour: limit(
      'The core stays dependency-free; ISO days convert anywhere.',
    ),
    props: range({}),
  },
  'DATE-A02-F19': {
    title: 'Custom adapter authoring and conformance suite',
    behaviour: limit('Arithmetic and parsing run on plain ISO days.'),
    props: range({}),
  },
  'DATE-A02-F24': {
    title: 'Generic TypeScript typing across adapters and shapes',
    behaviour: limit('Range values are typed as start and end ISO days.'),
    props: range({}),
  },
};
