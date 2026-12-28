import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const watch = (h: Harness, names: readonly string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const now = () => Date.UTC(2024, 2, 21, 12);

export const weekA11yDemos: Record<string, Feature> = {
  'DATE-A11-F06': {
    title: 'Locale-derived weekend days',
    behaviour:
      'In he-IL the weekend is Friday and Saturday; en-US marks Saturday and Sunday.',
    props: { locale: 'he-IL', highlightWeekends: true, now },
    setup: (h) => {
      for (const locale of ['en-US', 'he-IL'])
        h.button(locale, () => {
          h.el.locale = locale;
        });
    },
  },
  'DATE-A11-F07': {
    title: 'Weekend highlight toggle',
    behaviour: 'The button turns the weekend marker on and off.',
    props: { highlightWeekends: true, now },
    setup: (h) => {
      h.button('Toggle weekends', () => {
        h.el.highlightWeekends = !h.el.highlightWeekends;
      });
    },
  },
  'DATE-A11-F10': {
    title: 'Minimal days in the first week',
    behaviour:
      'With Monday weeks, requiring 4 days or 1 day in week one changes the week numbers of January 2027.',
    props: {
      showWeekNumbers: true,
      weekNumbering: 'custom',
      weekStartsOn: 1,
      minimalDaysInFirstWeek: 4,
      viewDate: Date.UTC(2027, 0, 15),
      now,
    },
    setup: (h) => {
      for (const days of [1, 4])
        h.button(`${days} day(s)`, () => {
          h.el.minimalDaysInFirstWeek = days;
        });
    },
  },
  'DATE-A11-F14': {
    title: 'Week selection from any day',
    behaviour: 'Click any day: the value is the whole week.',
    props: { mode: 'week', defaultValue: undefined, now },
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A11-F19': {
    title: 'Fiscal year start',
    behaviour:
      'With the fiscal year starting in April, the quarter grid labels follow it.',
    props: {
      mode: 'quarter',
      defaultValue: undefined,
      fiscalYearStartMonth: 4,
      now,
    },
    setup: (h) => {
      h.button('Start in January', () => {
        h.el.fiscalYearStartMonth = 1;
      });
    },
  },
  'DATE-A11-F23': {
    title: 'Runtime week configuration changes',
    behaviour:
      'Changing the first day of the week or the week numbers redraws the grid at once and keeps the value.',
    props: { now },
    setup: (h) => {
      h.button('Start Monday', () => {
        h.el.firstDayOfWeek = 1;
      });
      h.button('Show week numbers', () => {
        h.el.showWeekNumbers = true;
      });
    },
  },
  'DATE-A06-F03': {
    title: 'Separate start and end inputs',
    behaviour: 'Type each end into its own field.',
    props: {
      selection: 'range',
      defaultValue: undefined,
      rangeInputs: true,
      viewDate: Date.UTC(2024, 2, 15),
    },
    setup: (h) => watch(h, ['range-change']),
  },
  'DATE-A06-F12': {
    title: 'Edit one endpoint, keep the other',
    behaviour:
      'Press "End" below the calendar and click a day: only the end moves.',
    props: {
      selection: 'range',
      defaultValue: undefined,
      showRangeEnds: true,
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
      viewDate: Date.UTC(2024, 2, 15),
    },
    setup: (h) => watch(h, ['range-change']),
  },
  'DATE-A06-F16': {
    title: 'Linked multi-month range view',
    behaviour: 'Two months move together and a range can cross them.',
    props: {
      selection: 'range',
      defaultValue: undefined,
      rangeMonths: 2,
      viewDate: Date.UTC(2024, 2, 15),
    },
  },
};
