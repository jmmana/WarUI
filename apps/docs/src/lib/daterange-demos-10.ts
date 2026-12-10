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

const extras: Record<string, (h: Harness) => void> = {
  cycle: (h) => {
    for (const c of ['h12', 'h23'])
      h.button(c, () => {
        h.el.hourCycle = c as 'h12';
      });
  },
  prec: (h) => {
    for (const p of ['hour', 'minute', 'second', 'millisecond'])
      h.button(p, () => {
        h.el.rangeTimePrecision = p as 'hour';
      });
  },
  log: (h) =>
    h.el.addEventListener('war-range-time-change', (e) => {
      h.log(JSON.stringify((e as CustomEvent).detail));
    }),
  datetimes: (h) => {
    h.button('Show date-times', () =>
      h.log(JSON.stringify(h.el.getRangeDateTimes())),
    );
  },
  instants: (h) => {
    h.el.rangeValue = { start: '2024-03-10', end: '2024-03-10' };
    h.button('Set 02:30', () => {
      h.el.setRangeTimeValue('start', '02:30');
      h.log(JSON.stringify(h.el.getRangeInstants()));
    });
  },
};

export const rangeDemos10: Record<string, Feature> = {
  'DATE-A07-F02': {
    title: 'Optional time per boundary',
    behaviour:
      'Only the start has a time (endTimeEnabled = false); timeRequired makes a missing time invalid.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      showRangeTime: true,
      endTimeEnabled: false,
    }),
  },
  'DATE-A07-F03': {
    title: '12-hour and 24-hour clock',
    behaviour:
      'The summary line follows hourCycle: switch between h12 and h23.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      showRangeTime: true,
    }),
    setup: extras.cycle!,
  },
  'DATE-A07-F04': {
    title: 'Time precision: hour to millisecond',
    behaviour: 'Switch the precision; the inputs gain seconds or milliseconds.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      showRangeTime: true,
      rangeTimePrecision: 'second',
    }),
    setup: extras.prec!,
  },
  'DATE-A07-F05': {
    title: 'Hour, minute and second steps',
    behaviour: 'With minuteStep = 15 a typed 09:07 snaps to 09:00.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      showRangeTime: true,
      minuteStep: 15,
    }),
  },
  'DATE-A07-F07': {
    title: 'Typed time entry with segmented input',
    behaviour: 'The time inputs accept typed entry; invalid text is refused.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      showRangeTime: true,
    }),
  },
  'DATE-A07-F08': {
    title: 'Inline time columns layout',
    behaviour: 'Hour and minute are chosen from lists.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      showRangeTime: true,
      rangeTimeLayout: 'columns',
      minuteStep: 5,
    }),
  },
  'DATE-A07-F09': {
    title: 'Clock dial layout',
    behaviour: 'Pick the hour from a numbered dial (even hours shown).',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      showRangeTime: true,
      rangeTimeLayout: 'dial',
    }),
  },
  'DATE-A07-F10': {
    title: 'All-day toggle',
    behaviour:
      'Tick All day: the times are disabled and the range spans whole days.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      showRangeTime: true,
      showAllDayToggle: true,
    }),
    setup: extras.log!,
  },
  'DATE-A07-F11': {
    title: 'End-of-day inclusive vs exclusive',
    behaviour:
      'All-day ranges end at 23:59:59.999 inclusive, or at the next midnight when endBoundary = exclusive.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      showRangeTime: true,
      allDay: true,
      endBoundary: 'exclusive',
    }),
    setup: extras.datetimes!,
  },
  'DATE-A07-F12': {
    title: 'Time-only ranges',
    behaviour: 'The calendar is hidden: only a start and end time are chosen.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      showRangeTime: true,
      rangeTimeOnly: true,
      showDuration: true,
    }),
  },
  'DATE-A07-F13': {
    title: 'Overnight time ranges across midnight',
    behaviour:
      'With allowOvernight an end before the start (22:00 to 06:00) is valid and the duration wraps.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      showRangeTime: true,
      allowOvernight: true,
      showDuration: true,
    }),
  },
  'DATE-A07-F14': {
    title: 'Min and max time constraints',
    behaviour: 'Times outside 08:00 to 18:00 are refused.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      showRangeTime: true,
      rangeMinTime: '08:00',
      rangeMaxTime: '18:00',
    }),
  },
  'DATE-A07-F15': {
    title: 'Disabled time slots callback',
    behaviour: 'Times from 12:00 to 12:59 are disabled by a callback.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      showRangeTime: true,
      disabledRangeTime: (t: string) => t.startsWith('12:'),
    }),
  },
  'DATE-A07-F17': {
    title: 'Duration display and limits',
    behaviour:
      'The duration is shown; at least 30 and at most 600 minutes are allowed.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      showRangeTime: true,
      showDuration: true,
      minDuration: 30,
      maxDuration: 600,
    }),
  },
  'DATE-A07-F18': {
    title: 'Time range presets',
    behaviour: 'Presets fill both times at once.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      showRangeTime: true,
      timePresets: [
        { id: 'work', label: 'Working hours', start: '09:00', end: '17:00' },
        { id: 'lunch', label: 'Lunch', start: '12:00', end: '13:00' },
      ],
    }),
  },
  'DATE-A07-F19': {
    title: 'Now button and current-time indicator',
    behaviour:
      'Now sets the end time (start when no end) to the current time, rounded to the step.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      showRangeTime: true,
      showNowButton: true,
      nowRounding: 'step',
      minuteStep: 15,
      nowTime: '10:07',
    }),
  },
  'DATE-A07-F21': {
    title: 'Time zones and DST handling',
    behaviour:
      '10 March 2024 02:30 does not exist in New York; with dstGapPolicy = reject the instant is null.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      showRangeTime: true,
      timeZone: 'America/New_York',
      showTimeZoneLabel: true,
      dstGapPolicy: 'reject',
    }),
    setup: extras.instants!,
  },
  'DATE-A07-F22': {
    title: 'Localized time formatting',
    behaviour: 'The summary follows the locale and numbering system.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      showRangeTime: true,
      locale: 'ar-EG',
      numberingSystem: 'arab',
    }),
  },
  'DATE-A07-F23': {
    title: 'Keyboard and screen reader interaction model',
    behaviour:
      'Each time input has an accessible name and range-time changes are announced in the live region.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      showRangeTime: true,
      announce: true,
      rangeAnnouncements: true,
    }),
  },
  'DATE-A07-F25': {
    title: 'Responsive and touch time panel',
    behaviour:
      'Below 480 px the time fields stack; the native time input gives touch keyboards.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      showRangeTime: true,
    }),
  },
};
