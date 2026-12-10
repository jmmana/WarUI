import type { Feature } from './datetime-feature.js';

const now = () => Date.UTC(2024, 2, 15, 9, 7, 42);
const timeOnly = (extra: Record<string, unknown> = {}) => ({
  mode: 'time',
  isoFormat: 'local',
  hourCycle: 'h23',
  now,
  ...extra,
});

const cmp = {
  selection: 'range',
  defaultValue: undefined,
  defaultRangeValue: { start: '2024-03-11', end: '2024-03-17' },
  viewDate: 1710460800000,
  today: 1710460800000,
};

export const batch2Demos: Record<string, Feature> = {
  'DATE-A07-F05': {
    title: 'Milliseconds column',
    behaviour:
      'With showMilliseconds and millisecondStep=50 a fourth column lists 000 to 950 and the input shows HH:mm:ss.SSS.',
    props: timeOnly({
      showSeconds: true,
      showMilliseconds: true,
      millisecondStep: 50,
      format: 'HH:mm:ss.SSS',
      defaultValue: '2024-03-15T10:04:05.250',
    }),
  },
  'DATE-A07-F09': {
    title: 'Input-based time entry with segment editing',
    behaviour:
      'Type a time and blur or press Enter to parse it; with segments, Up and Down change the focused segment.',
    props: timeOnly({
      hourCycle: 'h12',
      format: 'hh:mm a',
      lenient: true,
      allowTyping: true,
      defaultValue: '2024-03-15T14:30',
    }),
  },
  'DATE-A07-F16': {
    title: "'Now' action",
    behaviour:
      'Now sets the frozen clock time (09:07:42), rounded to the 5-minute step with the chosen rounding.',
    props: timeOnly({
      showNowButton: true,
      nowRounding: 'step',
      stepRounding: 'nearest',
      nowLabel: 'Now',
      minuteStep: 5,
      defaultValue: undefined,
    }),
  },
  'DATE-A07-F22': {
    title: 'Keyboard navigation across time columns',
    behaviour:
      'The shortcut legend lists the keys; arrows change the value and move between columns.',
    props: timeOnly({
      shortcutHelp: true,
      minuteStep: 5,
      defaultValue: '2024-03-15T10:00',
    }),
  },
  'DATE-A04-F15': {
    title: 'Full keyboard navigation across views',
    behaviour:
      'Focus the grid: arrows move by day or week, PageUp/PageDown by month. The legend lists the bindings.',
    props: { shortcutHelp: true },
  },
  'DATE-A06-F23': {
    title: 'Drag to adjust range endpoints',
    behaviour:
      'Press a day and drag across the grid: the pending range grows; releasing commits it.',
    props: {
      selection: 'range',
      dragSelect: true,
      defaultValue: undefined,
      viewDate: 1710460800000,
      today: 1710460800000,
    },
  },
  'DATE-A04-F07': {
    title: 'Week view strip',
    behaviour:
      'Only the week of the focused day is shown; Previous and Next step by seven days.',
    props: {
      weekStrip: true,
      defaultValue: undefined,
      viewDate: 1710460800000,
      today: 1710460800000,
      weekStartsOn: 1,
    },
  },
  'DATE-A06-F19': {
    title: 'Comparison range: previous period',
    behaviour:
      'With comparison on, the 7 days before the picked range are derived and marked; comparison-change is logged.',
    props: { ...cmp, comparison: true },
    setup: (h) =>
      h.el.addEventListener('war-comparison-change', (e) => {
        h.log(`comparison ${JSON.stringify((e as CustomEvent).detail)}`);
      }),
  },
  'DATE-A06-F20': {
    title: 'Comparison modes: previous period, previous year, custom',
    behaviour:
      'previousYear with align=date shifts both ends back one calendar year; the buttons switch mode and alignment.',
    props: {
      ...cmp,
      comparison: true,
      comparisonMode: 'previousYear',
      comparisonAlign: 'date',
    },
    setup: (h) => {
      h.button('weekday', () => {
        h.el.comparisonAlign = 'weekday';
      });
      h.button('custom', () => {
        h.el.comparisonMode = 'custom';
        h.el.comparisonValue = { start: '2024-03-01', end: '2024-03-03' };
      });
    },
  },
  'DATE-A06-F21': {
    title: 'Comparison range styling and overlap',
    behaviour:
      'The custom comparison overlaps the primary range: overlapping days expose the day-overlap part; colour comes from --war-comparison-bg.',
    props: {
      ...cmp,
      comparison: true,
      comparisonMode: 'custom',
      comparisonValue: { start: '2024-03-08', end: '2024-03-11' },
    },
  },
  'DATE-A06-F22': {
    title: 'Comparison range input display and labelling',
    behaviour:
      'The derived comparison is printed under the field with a custom label; layout can be inline, stacked or hidden.',
    props: {
      ...cmp,
      comparison: true,
      comparisonLabel: 'Versus',
      comparisonInputLayout: 'stacked',
      comparisonSeparator: ' to ',
    },
  },
  'DATE-A06-F25': {
    title: 'RTL and locale-aware range presentation',
    behaviour:
      'With an Arabic locale and dir=rtl the grid and range band flow right-to-left.',
    props: { ...cmp, locale: 'ar', dir: 'rtl' },
  },
  'DATE-A07-F25': {
    title: 'Programmatic time API and events',
    behaviour:
      'setTime("14:45") updates the value and emits time-change; setTime("99:00") emits invalid and does not throw. focusColumn moves focus.',
    props: {
      mode: 'datetime',
      isoFormat: 'local',
      hourCycle: 'h23',
      defaultValue: '2024-03-15T10:00',
      now,
    },
    setup: (h) => {
      for (const name of ['time-change', 'invalid'])
        h.el.addEventListener(`war-${name}`, (e) => {
          h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
        });
      h.el.addEventListener('invalid', () => h.log('invalid (native)'));
      h.button('setTime 14:45', () => void h.el.setTime('14:45'));
      h.button('setTime 99:00', () => void h.el.setTime('99:00'));
      h.button('focus Minutes', () => void h.el.focusColumn('minute'));
    },
  },
};
