import { registerWarDateTimePickerTimePanel } from '@warlockcode/warui';
import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const watch = (h: Harness, names: readonly string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const choices = (
  h: Harness,
  prop: 'minDuration' | 'maxDuration',
  values: readonly (number | undefined)[],
) => {
  for (const value of values)
    h.button(`${prop}: ${value ?? 'none'}`, () => {
      h.el[prop] = value;
    });
};
const options = (
  h: Harness,
  prop: 'hourCycle' | 'minuteStep',
  values: readonly unknown[],
) => {
  for (const value of values)
    h.button(`${prop}: ${String(value)}`, () => {
      Object.assign(h.el, { [prop]: value });
    });
};
const now = () => Date.UTC(2024, 2, 15, 10, 0);
const timed = (extra: Record<string, unknown> = {}) => ({
  mode: 'datetime',
  isoFormat: 'local',
  format: 'yyyy-MM-dd HH:mm',
  hourCycle: 'h23',
  minuteStep: 15,
  defaultValue: '2024-03-15T10:00',
  now,
  ...extra,
});

export const timeCellDemos: Record<string, Feature> = {
  'DATE-A07-F04': {
    title: 'Seconds column',
    behaviour: 'A third column picks seconds.',
    props: timed({ showSeconds: true, format: 'yyyy-MM-dd HH:mm:ss' }),
  },
  'DATE-A07-F12': {
    title: 'Clock-face (analog dial) entry',
    behaviour:
      'Shown with war-date-time-picker; war-date-picker does not have this yet. A dial picks the hour and then the minutes by tap, drag or arrow keys. It needs registerWarDateTimePickerTimePanel(). Names used elsewhere map to: timePresentation "clock" is timeView, viewChange is the war-clock-view-change event.',
    props: timed({
      mode: 'time',
      format: 'HH:mm',
      minuteStep: 5,
      timeView: 'clock',
      clockInnerRing: true,
      clockInnerHours: '12-23',
      clockAccessibleMode: 'slider',
      clockAutoAdvance: true,
    }),
    setup: (h) => {
      registerWarDateTimePickerTimePanel();
      h.el.requestUpdate();
      options(h, 'hourCycle', ['h23', 'h12']);
      options(h, 'minuteStep', [1, 5, 15]);
      h.button('toggle auto-advance', () => {
        h.el.clockAutoAdvance = !h.el.clockAutoAdvance;
      });
      watch(h, ['clock-view-change', 'value-change']);
    },
  },
  'DATE-A07-F14': {
    title: 'Date-aware minimum date-time',
    behaviour:
      'Nothing before 15 March 10:30: on that day earlier times are disabled.',
    props: timed({ minDateTime: '2024-03-15T10:30' }),
  },
  'DATE-A07-F18': {
    title: 'Default time for new dates',
    behaviour: 'Picking a day in an empty picker uses the default time 09:30.',
    props: timed({ defaultValue: undefined, defaultTime: '09:30' }),
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A10-F03': {
    title: 'Weekend highlighting',
    behaviour: 'Saturdays and Sundays carry a weekend marker.',
    props: { highlightWeekends: true, now },
  },
  'DATE-A10-F05': {
    title: 'Special-date classes via callback',
    behaviour:
      'A dayStyle callback adds a part and style to every 10th of the month.',
    props: {
      now,
      dayStyle: (d: Date) =>
        d.getUTCDate() === 10
          ? { part: 'special', style: 'font-weight: 700' }
          : undefined,
    },
  },
  'DATE-A10-F13': {
    title: 'Adjacent-month days shown or hidden',
    behaviour:
      'Days of the neighbouring months are shown dimmed; the toggle hides them.',
    props: { showAdjacentDays: true, now },
    setup: (h) => {
      h.button('Hide adjacent days', () => {
        h.el.showAdjacentDays = false;
      });
    },
  },
  'DATE-A10-F14': {
    title: 'Selectable adjacent-month days',
    behaviour:
      'Click a grey day from the next month: it is selected and the panel moves there.',
    props: {
      showAdjacentDays: true,
      selectAdjacentDays: true,
      navigateOnAdjacentSelect: true,
      now,
    },
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A10-F12': {
    title: 'Tooltips explaining disabled days',
    behaviour: 'Hover or focus March 8: the reason is shown.',
    props: {
      now,
      disabledDates: ['2024-03-08'],
      showDisabledReason: true,
    },
  },
  'DATE-A07-F19': {
    title: 'Time range on a single day',
    behaviour:
      'Shown with war-date-time-picker; war-date-picker does not have this yet. Start and end times in one popup. Ends that break the duration rules are disabled, and a start moved past the end shifts it. Names used elsewhere map to: selectionMode is selection, value is defaultStartTime with defaultEndTime, rangeChange is the war-range-time-change event (start, end, minutes).',
    props: {
      mode: 'time',
      selection: 'range',
      showRangeTime: true,
      rangeTimeLayout: 'columns',
      rangeStartPolicy: 'shift',
      showDuration: true,
      hourCycle: 'h23',
      minuteStep: 30,
      minDuration: 30,
      defaultStartTime: '09:00',
      defaultEndTime: '17:30',
      timeZone: 'UTC',
      now,
    },
    setup: (h) => {
      choices(h, 'minDuration', [30, 60, 120]);
      choices(h, 'maxDuration', [undefined, 240, 600]);
      h.button('toggle overnight', () => {
        h.el.allowOvernight = !h.el.allowOvernight;
      });
      watch(h, ['range-time-change']);
    },
  },
  'DATE-A07-F20': {
    title: 'Date-time range with per-endpoint times',
    behaviour:
      'Shown with war-date-time-picker; war-date-picker does not have this yet. Pick two days, then give each end its time on the Start and End tabs. The 13th is disabled: contiguous only refuses a range over it. Names used elsewhere map to: selectionMode is selection, activeEndpoint is activeEnd, endpointChange is the war-range-endpoint-change event.',
    props: {
      mode: 'datetime',
      selection: 'range',
      display: 'inline',
      showRangeTime: true,
      rangeTimeLayout: 'columns',
      endpointTabs: true,
      showDuration: true,
      hourCycle: 'h23',
      minuteStep: 30,
      defaultStartTime: '10:00',
      defaultEndTime: '18:00',
      disabledDates: ['2024-03-13'],
      allowDisabledInRange: true,
      now,
    },
    setup: (h) => {
      h.button('toggle contiguous only', () => {
        h.el.contiguousOnly = !h.el.contiguousOnly;
        h.el.clearRange();
      });
      for (const end of ['start', 'end'] as const)
        h.button(`edit ${end}`, () => {
          h.el.activeEnd = end;
          h.el.requestUpdate();
        });
      choices(h, 'minDuration', [undefined, 60, 480]);
      watch(h, ['range-change', 'range-time-change', 'range-endpoint-change']);
    },
  },
};
