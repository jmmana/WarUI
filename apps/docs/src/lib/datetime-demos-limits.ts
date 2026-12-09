import { inForm, type Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const view = 1710460800000;
const march = (extra: Record<string, unknown> = {}) => ({
  viewDate: view,
  today: view,
  now: () => 1710496800000, // 2024-03-15 10:00 UTC
  ...extra,
});
const timed = (extra: Record<string, unknown> = {}) =>
  march({
    mode: 'datetime',
    isoFormat: 'local',
    format: 'yyyy-MM-dd HH:mm',
    hourCycle: 'h23',
    minuteStep: 15,
    defaultValue: '2024-03-15T10:00',
    ...extra,
  });
const log = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const lunch = [{ start: '12:00', end: '14:00', reason: 'Lunch break' }];

export const limitDemos: Record<string, Feature> = {
  'DATE-A10-F01': {
    title: 'Minimum and maximum date',
    behaviour: 'Only 5 to 25 March can be picked.',
    props: march({ min: '2024-03-05', max: '2024-03-25' }),
  },
  'DATE-A10-F02': {
    title: 'Daily minimum and maximum time',
    behaviour: 'Hours outside 09:00 to 17:00 are disabled every day.',
    props: timed({ minTime: '09:00', maxTime: '17:00' }),
  },
  'DATE-A10-F03': {
    title: 'Combined date-time boundary',
    behaviour: 'Nothing before 15 March 10:30; later days allow any time.',
    props: timed({ minDateTime: '2024-03-15T10:30' }),
  },
  'DATE-A10-F04': {
    title: 'Disabled dates from a list',
    behaviour: 'The 8th and 19th are disabled.',
    props: march({ disabledDates: ['2024-03-08', '2024-03-19'] }),
  },
  'DATE-A10-F05': {
    title: 'Disabled dates via callback',
    behaviour: 'A function disables every day ending in 3.',
    props: march({ isDateDisabled: (d: Date) => d.getUTCDate() % 10 === 3 }),
  },
  'DATE-A10-F06': {
    title: 'Disabled weekdays',
    behaviour: 'Weekends cannot be picked.',
    props: march({ disabledWeekdays: [0, 6] }),
  },
  'DATE-A10-F07': {
    title: 'Past-only and future-only',
    behaviour: 'Past days are disabled; switch to disable the future instead.',
    props: march({ disablePast: true }),
    setup: (h) => {
      h.button('Swap past and future', () => {
        h.el.disableFuture = !h.el.disableFuture;
        h.el.disablePast = !h.el.disableFuture;
      });
    },
  },
  'DATE-A10-F08': {
    title: 'Disabled date ranges',
    behaviour: '11 to 15 March is closed, with its reason.',
    props: march({
      disabledRanges: [
        { start: '2024-03-11', end: '2024-03-15', reason: 'Closed' },
      ],
    }),
  },
  'DATE-A10-F09': {
    title: 'Allow-list of dates',
    behaviour: 'Only the listed days can be picked.',
    props: march({
      enabledDates: ['2024-03-15', '2024-03-18', '2024-03-22'],
    }),
  },
  'DATE-A10-F10': {
    title: 'Disabled time ranges per date',
    behaviour: 'On 15 March the 12 and 13 hours are blocked.',
    props: timed({
      disabledTimes: [{ date: '2024-03-15', start: '12:00', end: '14:00' }],
    }),
  },
  'DATE-A10-F11': {
    title: 'Disable single hours, minutes and seconds',
    behaviour: 'Odd hours and minute 45 are disabled by a function.',
    props: timed({
      isTimeDisabled: (unit: string, value: number) =>
        (unit === 'hour' && value % 2 === 1) ||
        (unit === 'minute' && value === 45),
    }),
  },
  'DATE-A10-F12': {
    title: 'Styling disabled cells',
    behaviour: 'Disabled days carry data-reason, here drawn struck through.',
    props: march({
      disabledWeekdays: [0, 6],
      slotStyles: { day: 'text-decoration-thickness: 2px' },
    }),
    setup: (h) => {
      const style = h.doc.createElement('style');
      style.textContent =
        'war-date-time-picker::part(day):disabled { text-decoration: line-through; }';
      h.toolbar.append(style);
    },
  },
  'DATE-A10-F13': {
    title: 'Constraints in month and year views',
    behaviour: 'Months entirely outside the limits are disabled.',
    props: march({
      startView: 'month',
      min: '2024-02-10',
      max: '2024-05-20',
    }),
  },
  'DATE-A10-F14': {
    title: 'Navigation limits',
    behaviour: 'Next and previous cannot leave the allowed months.',
    props: march({ min: '2024-03-01', max: '2024-04-30' }),
  },
  'DATE-A10-F15': {
    title: 'Keyboard over disabled dates',
    behaviour:
      'Arrows can pass over weekends, which say why they are disabled.',
    props: march({ disabledWeekdays: [0, 6], showDisabledReason: true }),
  },
  'DATE-A10-F16': {
    title: 'Reject typed out-of-range values',
    behaviour: 'Type 2024-04-02: it is kept but marked invalid.',
    props: march({ max: '2024-03-25', outOfRange: 'reject' }),
  },
  'DATE-A10-F17': {
    title: 'Clamp typed values',
    behaviour: 'Type a Saturday: it moves to the nearest allowed day.',
    props: march({ disabledWeekdays: [0, 6], clampDisabled: true }),
    setup: (h) => {
      log(h, 'clamped');
    },
  },
  'DATE-A10-F18': {
    title: 'Disabled reason feedback',
    behaviour: 'Hover or focus a closed day to read why.',
    props: march({
      showDisabledReason: true,
      disabledRanges: [
        { start: '2024-03-11', end: '2024-03-13', reason: 'Inventory' },
      ],
    }),
  },
  'DATE-A10-F19': {
    title: 'Validity and forms',
    behaviour: 'Lunch time makes the field invalid and blocks submit.',
    props: timed({ disabledTimes: lunch }),
    setup: (h) => {
      inForm(h);
      h.button('Pick lunch time', () => {
        h.el.value = '2024-03-15T12:30';
      });
    },
  },
  'DATE-A10-F20': {
    title: 'Ranges across disabled dates',
    behaviour: 'A stay cannot include the closed 13th.',
    props: march({
      selection: 'range',
      defaultValue: undefined,
      disabledDates: ['2024-03-13'],
    }),
    setup: (h) => {
      log(h, 'range-invalid');
    },
  },
  'DATE-A10-F21': {
    title: 'Relative and live constraints',
    behaviour: 'The limit is "today"; move today and the calendar follows.',
    props: march({ disablePast: true }),
    setup: (h) => {
      h.button('Advance today', () => {
        h.el.today = view + 5 * 86_400_000;
      });
    },
  },
  'DATE-A10-F22': {
    title: 'Async availability',
    behaviour: 'Booked days load per month.',
    props: march({
      loadUnavailable: () =>
        Promise.resolve(['2024-03-06', '2024-03-07', '2024-03-20']),
    }),
  },
  'DATE-A10-F23': {
    title: 'Presets respect constraints',
    behaviour: 'Presets that hit disabled days are unavailable.',
    props: march({
      selection: 'range',
      defaultValue: undefined,
      disablePast: true,
      presets: ['today', 'last7'],
    }),
  },
  'DATE-A10-F24': {
    title: 'Time-zone aware constraints',
    behaviour: 'Office hours apply to wall time in the chosen zone.',
    props: timed({
      timeZone: 'Asia/Tokyo',
      isoFormat: 'offset',
      defaultValue: '2024-03-15T10:00+09:00',
      minTime: '09:00',
      maxTime: '17:00',
      zoneDisplay: 'offset',
    }),
  },
  'DATE-A10-F25': {
    title: 'Conflict diagnostics',
    behaviour: 'Contradictory settings are listed by getConstraintConflicts().',
    props: march({
      minTime: '18:00',
      maxTime: '09:00',
      disablePast: true,
      disableFuture: true,
    }),
    setup: (h) => {
      const note = h.note('Conflicts', '');
      void h.el.updateComplete.then(() => {
        note.textContent = `Conflicts: ${h.el.getConstraintConflicts().join(' ')}`;
      });
    },
    script: 'console.log(picker.getConstraintConflicts());',
  },
};
