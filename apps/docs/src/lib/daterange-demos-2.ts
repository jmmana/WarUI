import { inForm, type Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const range = (extra: Record<string, unknown> = {}) => ({
  selection: 'range',
  defaultValue: undefined,
  viewDate: 1710460800000,
  today: 1710460800000,
  ...extra,
});
const picked = {
  defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
};
const log = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const toggle = (
  h: Harness,
  label: string,
  prop: string,
  a: unknown,
  b: unknown,
) =>
  h.button(label, () => {
    const el = h.el as unknown as Record<string, unknown>;
    el[prop] = el[prop] === a ? b : a;
    h.log(`${prop} = ${String(el[prop])}`);
  });

export const rangeDemos2: Record<string, Feature> = {
  'DATE-A04-F01': {
    title: 'Basic month day grid',
    behaviour:
      'Days of one month in a week grid; click two days to make a range.',
    props: range(),
  },
  'DATE-A04-F02': {
    title: 'Weekday header row with label formats',
    behaviour:
      'The weekday header changes between narrow, short and long labels.',
    props: range(),
    setup: (h) => {
      for (const value of ['narrow', 'short', 'long'])
        h.button(`weekdayFormat = ${String(value)}`, () => {
          (h.el as unknown as Record<string, unknown>).weekdayFormat = value;
        });
    },
  },
  'DATE-A04-F03': {
    title: 'Today marker',
    behaviour: 'Today (15 March in this demo) carries a marker.',
    props: range({ showTodayIndicator: true }),
  },
  'DATE-A04-F04': {
    title: 'Range start and end highlighting',
    behaviour:
      'The first and last day of the range have their own style (data-range start and end).',
    props: range(picked),
  },
  'DATE-A04-F05': {
    title: 'In-range band highlighting',
    behaviour: 'Days between the ends form a band (data-range middle).',
    props: range({
      defaultRangeValue: { start: '2024-03-05', end: '2024-03-20' },
    }),
  },
  'DATE-A04-F06': {
    title: 'Hover range preview',
    behaviour:
      'After the first click, hovering a day previews the tentative range.',
    props: range(),
  },
  'DATE-A04-F07': {
    title: 'Single-day range rendering',
    behaviour: 'A one-day range is both start and end of its cell.',
    props: range({
      defaultRangeValue: { start: '2024-03-13', end: '2024-03-13' },
    }),
  },
  'DATE-A04-F08': {
    title: 'Outside-month days visibility',
    behaviour: 'Days of the neighbouring months are shown or hidden.',
    props: range(picked),
    setup: (h) =>
      toggle(h, 'Toggle showAdjacentDays', 'showAdjacentDays', true, false),
  },
  'DATE-A04-F09': {
    title: 'Outside-month day selectability and range continuity',
    behaviour:
      'With selectAdjacentDays, a day of the next month can be a range end.',
    props: range({ showAdjacentDays: true, selectAdjacentDays: true }),
  },
  'DATE-A04-F10': {
    title: 'Configurable first day of week',
    behaviour: 'The week starts on the chosen weekday.',
    props: range(),
    setup: (h) => {
      for (const value of [0, 1, 6])
        h.button(`firstDayOfWeek = ${String(value)}`, () => {
          (h.el as unknown as Record<string, unknown>).firstDayOfWeek = value;
        });
    },
  },
  'DATE-A04-F12': {
    title: 'Week numbers column',
    behaviour: 'A column shows the week numbers.',
    props: range({ showWeekNumbers: true }),
  },
  'DATE-A04-F13': {
    title: 'Week number click selects the whole week',
    behaviour: 'Clicking a week number selects the whole week as a range.',
    props: range({ showWeekNumbers: true, selectWeekOnWeekNumberClick: true }),
  },
  'DATE-A04-F14': {
    title: 'Fixed six-week layout',
    behaviour: 'Every month shows six weeks so the height never changes.',
    props: range({ fixedWeeks: true, showAdjacentDays: true }),
  },
  'DATE-A04-F15': {
    title: 'Density variants',
    behaviour: 'Compact and comfortable density.',
    props: range(picked),
    setup: (h) => {
      for (const value of ['compact', 'comfortable'])
        h.button(`density = ${String(value)}`, () => {
          (h.el as unknown as Record<string, unknown>).density = value;
        });
    },
  },
  'DATE-A04-F16': {
    title: 'Disabled and constrained dates rendering',
    behaviour: 'Disabled days are shown as such and cannot start a range.',
    props: range({ disabledDates: ['2024-03-13', '2024-03-14'] }),
  },
  'DATE-A04-F17': {
    title: 'RTL grid mirroring',
    behaviour: 'The grid is mirrored for right-to-left languages.',
    props: range({ ...picked, locale: 'ar-EG' }),
    setup: (h) => {
      h.el.setAttribute('dir', 'rtl');
    },
  },
  'DATE-A04-F18': {
    title: 'Grid keyboard navigation and roving focus',
    behaviour:
      'Arrow keys move one focused day at a time, Home and End move within the week.',
    props: range(),
  },
  'DATE-A04-F20': {
    title: 'Multi-month grids with continuous range',
    behaviour: 'Two months side by side; a range can cross both.',
    props: range({
      defaultRangeValue: { start: '2024-03-25', end: '2024-04-04' },
      numberOfMonths: 2,
    }),
  },
  'DATE-A05-F01': {
    title: 'Single month with previous/next controls',
    behaviour: 'Previous and next buttons move one month.',
    props: range(),
  },
  'DATE-A05-F02': {
    title: 'Two side-by-side linked months',
    behaviour: 'Two linked months move together.',
    props: range({ ...picked, numberOfMonths: 2 }),
  },
  'DATE-A05-F03': {
    title: 'N months in a configurable grid',
    behaviour: 'Three months in a row.',
    props: range({ ...picked, numberOfMonths: 3 }),
  },
  'DATE-A05-F04': {
    title: 'Stacked vertical orientation',
    behaviour: 'Months stacked vertically.',
    props: range({
      ...picked,
      numberOfMonths: 2,
      panelOrientation: 'vertical',
    }),
  },
  'DATE-A05-F06': {
    title: 'Navigation step size (paged vs single)',
    behaviour:
      'Navigation moves one month, or a whole page of months when paging is on.',
    props: range({ ...picked, numberOfMonths: 2 }),
    setup: (h) =>
      toggle(h, 'Toggle pagedNavigation', 'pagedNavigation', true, false),
  },
  'DATE-A05-F07': {
    title: 'Navigation bounds from minDate/maxDate',
    behaviour: 'Navigation stops at the months that contain min and max.',
    props: range({ min: '2024-02-10', max: '2024-04-20' }),
  },
  'DATE-A05-F08': {
    title: 'Month view: jump via caption click',
    behaviour:
      'Start on the month view and pick a month to drill into the days.',
    props: range({ startView: 'month' }),
  },
  'DATE-A05-F09': {
    title: 'Year view drill-up',
    behaviour: 'Start on the year view.',
    props: range({ startView: 'year' }),
  },
  'DATE-A05-F11': {
    title: 'Month/year dropdown caption',
    behaviour: 'Month and year dropdowns in the caption.',
    props: range({ monthDropdown: true, yearDropdown: true }),
  },
  'DATE-A05-F12': {
    title: 'Today button',
    behaviour: 'The Today button moves the view to the current month.',
    props: range({ showTodayButton: true }),
  },
  'DATE-A05-F13': {
    title: 'Keyboard navigation across months',
    behaviour: 'PageUp and PageDown move by a month while a day has focus.',
    props: range(picked),
  },
  'DATE-A05-F15': {
    title: 'Programmatic scroll-to-month / navigate API',
    behaviour: 'Move the view from code without changing the selection.',
    props: range(picked),
    setup: (h) => {
      h.button('Go to June 2024', () => {
        h.el.viewDate = Date.UTC(2024, 5, 1);
      });
      h.button('Go to March 2024', () => {
        h.el.viewDate = Date.UTC(2024, 2, 1);
      });
    },
  },
  'DATE-A05-F16': {
    title: 'Initial visible month resolution',
    behaviour:
      'The month shown first is the one of the value, or the viewDate when there is none.',
    props: range({
      ...picked,
      viewDate: Date.UTC(2025, 0, 10),
      defaultRangeValue: undefined,
    }),
  },
  'DATE-A05-F18': {
    title: 'Fixed weeks and outside days for pane alignment',
    behaviour: 'Fixed weeks keep the panes aligned.',
    props: range({
      numberOfMonths: 2,
      fixedWeeks: true,
      showAdjacentDays: true,
    }),
  },
  'DATE-A05-F24': {
    title: 'RTL and locale-aware navigation',
    behaviour: 'Right-to-left layout reverses the arrows.',
    props: range({ ...picked, locale: 'he-IL' }),
    setup: (h) => {
      h.el.setAttribute('dir', 'rtl');
    },
  },
  'DATE-A08-F01': {
    title: 'Minimum and maximum selectable dates',
    behaviour: 'Days before min and after max cannot be picked.',
    props: range({ min: '2024-03-05', max: '2024-03-25' }),
  },
  'DATE-A08-F03': {
    title: 'Disabled specific dates',
    behaviour: 'Specific dates are disabled.',
    props: range({ disabledDates: ['2024-03-13', '2024-03-20'] }),
  },
  'DATE-A08-F04': {
    title: 'Disabled date ranges',
    behaviour: 'A whole span of dates is disabled.',
    props: range({
      disabledRanges: [{ start: '2024-03-18', end: '2024-03-22' }],
    }),
  },
  'DATE-A08-F05': {
    title: 'Disabled weekdays',
    behaviour: 'Weekends are disabled.',
    props: range({ disabledWeekdays: [0, 6] }),
  },
  'DATE-A08-F06': {
    title: 'Disabled-date predicate function',
    behaviour:
      'A predicate disables every day whose date is a multiple of ten.',
    props: range({ isDateDisabled: (d: Date) => d.getUTCDate() % 10 === 0 }),
  },
  'DATE-A08-F07': {
    title: 'Combined disabled sources and precedence',
    behaviour:
      'Min, weekdays and a list of dates combine: a day is disabled if any source disables it.',
    props: range({
      min: '2024-03-05',
      disabledWeekdays: [0],
      disabledDates: ['2024-03-13'],
    }),
  },
  'DATE-A08-F08': {
    title: 'Minimum span length',
    behaviour: 'A range shorter than 3 days is refused with a message.',
    props: range({ minRangeLength: 3 }),
    setup: (h) => log(h, 'range-change', 'range-invalid'),
  },
  'DATE-A08-F09': {
    title: 'Maximum span length',
    behaviour: 'A range longer than 5 days is refused with a message.',
    props: range({ maxRangeLength: 5 }),
    setup: (h) => log(h, 'range-change', 'range-invalid'),
  },
  'DATE-A08-F10': {
    title: 'Span counting modes',
    behaviour:
      'Count in days or nights: with nights, a one-night stay needs two days.',
    props: range({
      rangeUnit: 'nights',
      minRangeLength: 2,
      rangeSummary: true,
    }),
    setup: (h) => {
      for (const value of ['days', 'nights'])
        h.button(`rangeUnit = ${String(value)}`, () => {
          (h.el as unknown as Record<string, unknown>).rangeUnit = value;
          h.el.clearRange();
        });
    },
  },
  'DATE-A08-F11': {
    title: 'Ranges crossing disabled days policy',
    behaviour:
      'The 13th is disabled: a range over it is refused until the policy allows it.',
    props: range({ disabledDates: ['2024-03-13'] }),
    setup: (h) =>
      toggle(
        h,
        'Toggle allowDisabledInRange',
        'allowDisabledInRange',
        true,
        false,
      ),
  },
  'DATE-A08-F13': {
    title: 'Required range',
    behaviour: 'Required: an empty range is invalid.',
    props: range({ required: true }),
    setup: (h) => inForm(h),
  },
  'DATE-A08-F14': {
    title: 'Partial and open-ended ranges',
    behaviour: 'One click is a valid from-range when open ranges are allowed.',
    props: range({ allowOpenRange: true }),
    setup: (h) => log(h, 'range-change', 'range-invalid'),
  },
  'DATE-A08-F16': {
    title: 'Structured validation error objects',
    behaviour: 'Refusals arrive as events with a reason.',
    props: range({ minRangeLength: 3, maxRangeLength: 7 }),
    setup: (h) => log(h, 'range-change', 'range-invalid'),
  },
  'DATE-A08-F18': {
    title: 'Typed input validation',
    behaviour: 'Type a range that breaks the rules and the field is invalid.',
    props: range({ inputMode: 'freeText', maxRangeLength: 5 }),
    setup: (h) => log(h, 'range-invalid', 'invalid'),
  },
  'DATE-A08-F19': {
    title: 'Native form validity integration',
    behaviour:
      'Inside a form, an invalid range blocks Submit through the native validity state.',
    props: range({ required: true, maxRangeLength: 5 }),
    setup: (h) => inForm(h),
  },
  'DATE-A08-F20': {
    title: 'Form reset and validation state restore',
    behaviour: 'Reset returns the form to its initial range and clears errors.',
    props: range(picked),
    setup: (h) => inForm(h),
  },
  'DATE-A08-F21': {
    title: 'Disabled-day reasons',
    behaviour: 'Hover a disabled day to see why it is disabled.',
    props: range({ disabledWeekdays: [0, 6], showDisabledReason: true }),
  },
  'DATE-A08-F25': {
    title: 'Custom and cross-field validators',
    behaviour: 'A custom validator: ranges must start on a Monday.',
    props: range({
      rangeValidator: ({ start }: { start: string }) =>
        new Date(start).getUTCDay() === 1
          ? undefined
          : 'Start on a Monday, please.',
    }),
    setup: (h) => log(h, 'range-change', 'range-invalid'),
  },
  'DATE-A08-F27': {
    title: 'Imperative validation API and events',
    behaviour: 'validity and checkValidity() report the state on demand.',
    props: range({ minRangeLength: 3, required: true }),
    setup: (h) => {
      log(h, 'range-invalid');
      h.button('checkValidity()', () => h.log(String(h.el.checkValidity())));
      h.button('getConstraintConflicts()', () =>
        h.log(JSON.stringify(h.el.getConstraintConflicts())),
      );
    },
  },
  'DATE-A09-F01': {
    title: 'Enable Built-in Presets',
    behaviour: 'Built-in presets appear as buttons.',
    props: range({
      presets: ['last:7:day', 'last:30:day'],
      today: 1710460800000,
    }),
  },
  'DATE-A09-F02': {
    title: 'Choosing and Ordering Built-in Presets',
    behaviour: 'The order of the presets array is the order of the buttons.',
    props: range({ presets: ['last:30:day', 'last:7:day', 'last:14:day'] }),
  },
  'DATE-A09-F03': {
    title: 'Period-to-Date Built-ins (Week, Month, Quarter, Year)',
    behaviour: 'Period-to-date presets end today.',
    props: range({
      presets: ['todate:month', 'todate:quarter', 'todate:year'],
    }),
  },
  'DATE-A09-F04': {
    title: 'Previous-Period Built-ins',
    behaviour:
      'Previous-period presets select the whole previous week or month.',
    props: range({ presets: ['previous:week', 'previous:month'] }),
  },
  'DATE-A09-F11': {
    title: 'Side List Placement',
    behaviour: 'The preset list sits beside the calendar.',
    props: range({
      presets: ['last:7:day', 'last:30:day'],
      presetLayout: 'side',
    }),
  },
  'DATE-A09-F12': {
    title: 'Chip Placement',
    behaviour: 'The preset list sits under the calendar.',
    props: range({
      presets: ['last:7:day', 'last:30:day'],
      presetLayout: 'footer',
    }),
  },
  'DATE-A09-F15': {
    title: 'Active-Preset Detection',
    behaviour: 'The preset equal to the value is shown pressed.',
    props: range({
      presets: ['last:7:day', 'last:30:day'],
      defaultRangeValue: { start: '2024-03-09', end: '2024-03-15' },
    }),
    setup: (h) =>
      h.button('getActivePreset()', () =>
        h.log(String(h.el.getActivePreset())),
      ),
  },
  'DATE-A09-F17': {
    title: 'Apply Behaviour: Immediate vs Confirm',
    behaviour: 'Immediate applies on click; staged waits for confirmation.',
    props: range({
      presets: ['last:7:day', 'last:30:day'],
      presetApply: 'staged',
    }),
    setup: (h) => {
      for (const value of ['immediate', 'staged'])
        h.button(`presetApply = ${String(value)}`, () => {
          (h.el as unknown as Record<string, unknown>).presetApply = value;
        });
    },
  },
  'DATE-A09-F26': {
    title: 'Programmatic Preset API and Events',
    behaviour: 'applyPreset() selects a preset from code.',
    props: range({ presets: ['last:7:day', 'last:30:day'] }),
    setup: (h) => {
      log(h, 'range-change');
      h.button('applyPreset(last:7:day)', () =>
        h.log(String(h.el.applyPreset('last:7:day'))),
      );
    },
  },
};
