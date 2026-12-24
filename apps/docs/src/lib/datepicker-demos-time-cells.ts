import { registerWarDateTimePickerTimePanel } from '@warlockcode/warui';
import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const watch = (h: Harness, names: readonly string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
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
};
