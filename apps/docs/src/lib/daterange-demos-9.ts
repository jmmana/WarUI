import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const today = 1710460800000; // 2024-03-15, a Friday
const range = (extra: Record<string, unknown> = {}) => ({
  selection: 'range',
  defaultValue: undefined,
  viewDate: today,
  today,
  ...extra,
});

const SPRINTS = [
  { start: '2024-03-01', end: '2024-03-14', label: 'Sprint 1' },
  { start: '2024-03-15', end: '2024-03-28', label: 'Sprint 2' },
  { start: '2024-03-29', end: '2024-04-11', label: 'Sprint 3' },
];
const TEN = (day: string) => {
  const n = Math.floor(
    (Date.parse(day) - Date.parse('2024-03-01')) / 864e5 / 10,
  );
  const at = (k: number) =>
    new Date(Date.parse('2024-03-01') + k * 864e5).toISOString().slice(0, 10);
  return { start: at(n * 10), end: at(n * 10 + 9), label: `Block ${n + 1}` };
};
const extras: Record<string, (h: Harness) => void> = {
  grans: (h) => {
    for (const g of ['day', 'week', 'month', 'quarter', 'year'])
      h.button(g, () => {
        h.el.rangeGranularity = g as 'day';
      });
  },
  locales: (h) => {
    for (const l of ['en-US', 'es-ES', 'ar-EG'])
      h.button(l, () => {
        h.el.locale = l;
      });
  },
  log: (h) =>
    h.el.addEventListener('war-range-change', (e) => {
      h.log(JSON.stringify((e as CustomEvent).detail.output));
    }),
  periods: (h) =>
    h.el.addEventListener('war-range-change', () => {
      h.log(JSON.stringify(h.el.getRangePeriods()));
    }),
  preset: (h) => {
    h.button('Last 7 days', () => h.el.applyPreset('last:7:day'));
  },
};

export const rangeDemos9: Record<string, Feature> = {
  'DATE-A06-F01': {
    title: 'Day-granularity range selection',
    behaviour:
      'Click two days: the range ends exactly on the days chosen (the default granularity).',
    props: range({}),
  },
  'DATE-A06-F02': {
    title: 'Granularity switcher',
    behaviour:
      'Switch granularity with the buttons; an existing range is re-snapped to whole periods.',
    props: range({
      defaultRangeValue: { start: '2024-03-12', end: '2024-03-20' },
      rangeGranularity: 'week',
    }),
    setup: extras.grans!,
  },
  'DATE-A06-F03': {
    title: 'Locale week selection',
    behaviour:
      'Clicking a day selects its whole week; en-US weeks start on Sunday, es-ES on Monday.',
    props: range({ rangeGranularity: 'week', singlePeriod: true }),
    setup: extras.locales!,
  },
  'DATE-A06-F04': {
    title: 'ISO 8601 week selection',
    behaviour: 'Weeks run Monday to Sunday with ISO week numbering.',
    props: range({
      rangeGranularity: 'week',
      singlePeriod: true,
      weekStartsOn: 1,
      weekNumbering: 'iso',
      showWeekNumbers: true,
    }),
  },
  'DATE-A06-F05': {
    title: 'Week number column and click-to-select',
    behaviour: 'Click a week number to select that whole week.',
    props: range({
      rangeGranularity: 'week',
      showWeekNumbers: true,
      selectWeekOnWeekNumberClick: true,
    }),
  },
  'DATE-A06-F06': {
    title: 'Month granularity selection',
    behaviour:
      'Click any day: the range snaps to whole months (first click start month, second click end month).',
    props: range({ rangeGranularity: 'month' }),
  },
  'DATE-A06-F07': {
    title: 'Calendar quarter selection',
    behaviour: 'One click selects the calendar quarter around the day.',
    props: range({ rangeGranularity: 'quarter', singlePeriod: true }),
  },
  'DATE-A06-F08': {
    title: 'Year granularity selection',
    behaviour: 'Two clicks select whole years.',
    props: range({ rangeGranularity: 'year' }),
  },
  'DATE-A06-F09': {
    title: 'Boundary snapping and end inclusivity',
    behaviour:
      'Months snap to the last day; endBoundary = exclusive reports the next day, as half-open intervals need.',
    props: range({ rangeGranularity: 'month', endBoundary: 'exclusive' }),
    setup: extras.log!,
  },
  'DATE-A06-F10': {
    title: 'Value re-snapping on granularity change',
    behaviour:
      'Pick a day range, then switch to month: the value expands to whole months.',
    props: range({
      defaultRangeValue: { start: '2024-03-12', end: '2024-04-03' },
    }),
    setup: extras.grans!,
  },
  'DATE-A06-F11': {
    title: 'Granularity-aware text input parsing',
    behaviour:
      'Type 2024-03-12 - 2024-04-03 and press Enter: the value snaps to whole months.',
    props: range({ rangeGranularity: 'month', showInput: true }),
  },
  'DATE-A06-F12': {
    title: 'Fiscal year configuration',
    behaviour:
      'The fiscal year starts in April, so a year selection runs April to March.',
    props: range({
      rangeGranularity: 'year',
      singlePeriod: true,
      fiscalYearStartMonth: 4,
    }),
  },
  'DATE-A06-F13': {
    title: 'Fiscal quarter and fiscal month selection',
    behaviour:
      'With a fiscal year starting in July, a quarter click selects the fiscal quarter.',
    props: range({
      rangeGranularity: 'quarter',
      singlePeriod: true,
      fiscalYearStartMonth: 7,
    }),
  },
  'DATE-A06-F14': {
    title: '4-4-5 retail calendar periods',
    behaviour:
      'Periods follow a 4-4-5 week pattern from the retail year start; one click selects a period.',
    props: range({
      rangeGranularity: 'retail',
      singlePeriod: true,
      retailCalendar: { yearStart: '2024-02-04' },
    }),
  },
  'DATE-A06-F15': {
    title: '53-week fiscal years (leap week)',
    behaviour:
      'Year 0 is a 53-week year, so its last period is one week longer.',
    props: range({
      rangeGranularity: 'retail',
      singlePeriod: true,
      retailCalendar: { yearStart: '2024-02-04', leapYears: [0] },
    }),
  },
  'DATE-A06-F16': {
    title: 'Custom period definitions (explicit list)',
    behaviour:
      'Sprints defined as an explicit list; one click selects a sprint.',
    props: range({
      rangeGranularity: 'custom',
      singlePeriod: true,
      customPeriods: SPRINTS,
    }),
  },
  'DATE-A06-F17': {
    title: 'Generated custom periods (recurrence rule)',
    behaviour:
      'Periods are generated by a function: every 10 days from 1 March.',
    props: range({
      rangeGranularity: 'custom',
      singlePeriod: true,
      customPeriods: TEN,
    }),
  },
  'DATE-A06-F18': {
    title: 'Min/max and disabled dates at coarse granularity',
    behaviour:
      'A period is refused unless all its edges are allowed; min is 5 March, so the first week is refused.',
    props: range({
      rangeGranularity: 'week',
      singlePeriod: true,
      min: '2024-03-05',
    }),
  },
  'DATE-A06-F19': {
    title: 'Min/max span in granularity units',
    behaviour:
      'The range must span 2 to 3 months; shorter or longer picks are refused.',
    props: range({ rangeGranularity: 'month', minPeriods: 2, maxPeriods: 3 }),
  },
  'DATE-A06-F20': {
    title: 'Granularity-aware presets',
    behaviour:
      "Applying 'Last 7 days' at month granularity snaps the preset to whole months.",
    props: range({ rangeGranularity: 'month', presets: ['last:7:day'] }),
    setup: extras.preset!,
  },
  'DATE-A06-F21': {
    title: 'Period descriptor output value',
    behaviour: 'The log lists each covered period with its label.',
    props: range({ rangeGranularity: 'month' }),
    setup: extras.periods!,
  },
  'DATE-A06-F22': {
    title: 'Time zone and DST-correct period boundaries',
    behaviour:
      'Periods are calendar days, so the DST change on 10 March 2024 never shifts a boundary.',
    props: range({
      rangeGranularity: 'week',
      singlePeriod: true,
      timeZone: 'America/New_York',
    }),
  },
  'DATE-A06-F23': {
    title: 'Snapped hover preview',
    behaviour:
      'After the first click, hovering shows the whole snapped periods that would be selected.',
    props: range({ rangeGranularity: 'week' }),
  },
  'DATE-A06-F24': {
    title: 'Keyboard navigation across granularity grids',
    behaviour: 'Left and Right move focus by a whole period; Enter selects it.',
    props: range({ rangeGranularity: 'month', singlePeriod: true }),
  },
  'DATE-A06-F25': {
    title: 'Single-period selection mode',
    behaviour: 'One click completes the range with exactly one period.',
    props: range({ rangeGranularity: 'month', singlePeriod: true }),
  },
  'DATE-A06-F26': {
    title: 'Localized period labels',
    behaviour:
      'Labels follow the locale: change it and the field text updates.',
    props: range({
      rangeGranularity: 'month',
      showInput: true,
      defaultRangeValue: { start: '2024-03-01', end: '2024-05-31' },
    }),
    setup: extras.locales!,
  },
};
