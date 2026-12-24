import type { Feature } from './datetime-feature.js';
import { check, select, type Harness } from './datetime-example.js';

const watch = (h: Harness, names: readonly string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const range = (extra: Record<string, unknown> = {}) => ({
  selection: 'range',
  defaultValue: undefined,
  viewDate: Date.UTC(2024, 2, 15),
  ...extra,
});
const now = () => Date.UTC(2024, 2, 21, 12);

/** Logs the events and, on demand, what getValue() returns. */
function watchValue(h: Parameters<typeof watch>[0]): void {
  watch(h, ['value-change']);
  h.button('getValue()', () =>
    h.log(`getValue ${JSON.stringify(h.el.getValue())}`),
  );
}

export const selectionDemos: Record<string, Feature> = {
  'DATE-A05-F01': {
    title: 'Single date selection',
    behaviour:
      'Click a day: it becomes the value and the previous one is released.',
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A05-F04': {
    title: 'Contiguous range selection',
    behaviour:
      'Click a first day and then a second one; the range value is { start, end } and both ends are marked.',
    props: range(),
    setup: (h) => watch(h, ['range-change']),
  },
  'DATE-A05-F07': {
    title: 'Range with partial value',
    behaviour:
      'After the first click the range has only a start (complete: false); the second click completes it.',
    props: range(),
    setup: (h) => watch(h, ['range-change']),
  },
  'DATE-A05-F08': {
    title: 'Range serialization and partial ranges',
    behaviour:
      'The output is null until both days are picked, and uses the value format. Picking an earlier second day swaps the two.',
    props: range({ emitPartialRange: false, valueFormat: 'dd/MM/yyyy' }),
    controls: [
      check('emitPartialRange', 'emitPartialRange', false),
      select('valueFormat', 'valueFormat', 'dd/MM/yyyy', [
        'dd/MM/yyyy',
        'MM/dd/yyyy',
        'yyyy-MM-dd',
      ]),
    ],
    setup: (h) => {
      watch(h, ['range-change']);
      h.button('getRangeOutput()', () =>
        h.log(`output ${JSON.stringify(h.el.getRangeOutput())}`),
      );
    },
  },
  'DATE-A05-F12': {
    title: 'Week value serialization',
    behaviour:
      'With valueFormat "week" the value is the ISO week, its Monday and its Sunday, as ISO days (yyyy-MM-dd), or in the pattern written after a colon, as in week:dd/MM/yyyy; week:date and week:timestamp give midnight on this machine. The week text alone is accepted as input, and so are start or end in that pattern.',
    props: { mode: 'week', valueFormat: 'week', defaultValue: '2025-W01' },
    controls: [
      select('weekNumbering', 'weekNumbering', 'iso', ['iso', 'us', 'locale']),
      select('valueFormat', 'valueFormat', 'week', [
        'week',
        'week:dd/MM/yyyy',
        'week:date',
        '',
      ]),
    ],
    setup: (h) => {
      h.button('getValue()', () =>
        h.log(`getValue ${JSON.stringify(h.el.getValue())}`),
      );
    },
  },
  'DATE-A05-F09': {
    title: 'Range length limits',
    behaviour:
      'A range must span 3 to 7 days: once the start is picked, ends outside that are disabled. rangeInclusive false counts nights.',
    props: range({ minRangeDays: 3, maxRangeDays: 7 }),
    setup: (h) => {
      watch(h, ['range-change', 'range-invalid']);
      h.button('Count nights', () => {
        h.el.rangeInclusive = false;
        h.el.clearRange();
      });
    },
  },
  'DATE-A05-F10': {
    title: 'Ranges across disabled dates',
    behaviour:
      'March 14 is disabled. block (the start) disables the ends beyond it, allow reports it in the event and truncate cuts the range before it.',
    props: range({
      disabledDates: ['2024-03-14'],
      rangeDisabledPolicy: 'block',
    }),
    setup: (h) => {
      watch(h, ['range-change', 'range-invalid', 'range-adjusted']);
      for (const policy of ['allow', 'block', 'truncate'] as const)
        h.button(`Policy ${policy}`, () => {
          h.el.rangeDisabledPolicy = policy;
          h.el.clearRange();
        });
    },
  },
  'DATE-A05-F11': {
    title: 'Week selection',
    behaviour:
      'Click any day or week number: the whole week is the value. first-day-of-week moves the week boundaries (weekStartsOn applies with locale or custom numbering).',
    props: {
      mode: 'week',
      defaultValue: undefined,
      showWeekNumbers: true,
      selectWeekOnWeekNumberClick: true,
      now,
    },
    controls: [
      select('weekNumbering', 'weekNumbering', 'iso', ['iso', 'us', 'locale']),
    ],
    setup: (h) => {
      watch(h, ['value-change']);
      for (const [day, name] of [
        [1, 'Monday'],
        [0, 'Sunday'],
        [6, 'Saturday'],
      ] as const)
        h.button(`first-day-of-week ${name}`, () => {
          h.el.firstDayOfWeek = day;
        });
    },
  },
  'DATE-A05-F13': {
    title: 'Month selection',
    behaviour:
      'Pick a month. With valueFormat "month" the value is yyyy-MM; month:date gives its first day. Without valueFormat the value is as before.',
    props: {
      mode: 'month',
      valueFormat: 'month',
      defaultValue: undefined,
      now,
    },
    controls: [
      select('valueFormat', 'valueFormat', 'month', [
        'month',
        'month:date',
        'month:dd/MM/yyyy',
        '',
      ]),
    ],
    setup: (h) => watchValue(h),
  },
  'DATE-A05-F14': {
    title: 'Quarter selection',
    behaviour:
      'Pick a quarter. With valueFormat "quarter" the value is the quarter with its first and last day. fiscalYearStartMonth 4 starts the fiscal year in April, and fiscalYearLabel "end-year" names it after the year it ends in.',
    props: {
      mode: 'quarter',
      valueFormat: 'quarter',
      defaultValue: undefined,
      fiscalYearStartMonth: 4,
      fiscalYearLabel: 'end-year',
      now,
    },
    controls: [
      select('valueFormat', 'valueFormat', 'quarter', [
        'quarter',
        'quarter:dd/MM/yyyy',
        'quarter:date',
        '',
      ]),
    ],
    setup: (h) => watchValue(h),
  },
  'DATE-A05-F15': {
    title: 'Year selection',
    behaviour:
      'Pick a year from the page of years. With valueFormat "year" the value is yyyy; year:date gives January 1.',
    props: { mode: 'year', valueFormat: 'year', defaultValue: undefined, now },
    controls: [
      select('valueFormat', 'valueFormat', 'year', ['year', 'year:date', '']),
    ],
    setup: (h) => watchValue(h),
  },
  'DATE-A05-F19': {
    title: 'Switching the selection mode at runtime',
    behaviour:
      'setMode() converts the current value: the day becomes its month or year, and mode-change is logged.',
    props: { now },
    setup: (h) => {
      watch(h, ['mode-change']);
      for (const m of ['date', 'month', 'year'] as const)
        h.button(m, () => void h.el.setMode(m));
    },
  },
  'DATE-A05-F21': {
    title: 'Programmatic selection',
    behaviour:
      'selectDate() picks a day, clear() empties the value, getValue() reads it.',
    setup: (h) => {
      watch(h, ['value-change', 'cleared']);
      h.button('selectDate 2024-03-25', () =>
        h.el.selectDate({ year: 2024, month: 3, day: 25 }),
      );
      h.button('clear()', () => void h.el.clear());
      h.button('getValue()', () =>
        h.log(`getValue ${String(h.el.getValue())}`),
      );
    },
  },
  'DATE-A05-F24': {
    title: 'Native form submission',
    behaviour:
      'Submit the form: the value is sent under the field name, a range as name[start] and name[end] with formFieldNaming "brackets", and reset() brings back the default.',
    props: {
      name: 'stay',
      required: true,
      selection: 'range',
      formFieldNaming: 'brackets',
    },
    controls: [
      select('selection', 'selection', 'range', [
        'single',
        'multiple',
        'range',
      ]),
      select('formFieldNaming', 'formFieldNaming', 'brackets', [
        'brackets',
        'suffix',
        '',
      ]),
    ],
    setup: (h) => {
      h.button('Report validity', () => h.log(`valid ${h.el.checkValidity()}`));
    },
  },
};
