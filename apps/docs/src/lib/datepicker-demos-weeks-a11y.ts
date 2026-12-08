import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const watch = (h: Harness, names: readonly string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const now = () => Date.UTC(2024, 2, 21, 12);
const grid = 'Tab into the grid. ';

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
  'DATE-A16-F04': {
    title: 'Grid structure and weekday headers',
    behaviour:
      'The calendar is a role="grid" with a column header per weekday carrying its full name.',
    props: { now },
  },
  'DATE-A16-F06': {
    title: 'Roving tabindex',
    behaviour: `${grid}Only one day is in the tab order; arrows move it.`,
    props: { now },
  },
  'DATE-A16-F07': {
    title: 'Selected and today states',
    behaviour:
      'The selected day has aria-selected and today has aria-current="date", also in its name.',
    props: { now },
  },
  'DATE-A16-F08': {
    title: 'Disabled and unavailable dates',
    behaviour:
      'Disabled days carry aria-disabled and the reason is part of their accessible name.',
    props: { disabledDates: ['2024-03-08'], now },
  },
  'DATE-A16-F09': {
    title: 'Initial focus on open',
    behaviour:
      'With a modal popup, opening it moves focus to the selected day.',
    props: { display: 'popup', modalPopup: true, now },
    setup: (h) => {
      h.button('Open', () => h.el.show());
    },
  },
  'DATE-A16-F11': {
    title: 'Escape closes and returns focus',
    behaviour: 'Open the popup, press Escape: it closes.',
    props: { display: 'popup', now },
    setup: (h) => {
      watch(h, ['open-change']);
      h.button('Open', () => h.el.show());
    },
  },
  'DATE-A16-F12': {
    title: 'Month changes are announced',
    behaviour:
      'The header title is a polite live region, so Next announces the new month.',
    props: { now },
  },
  'DATE-A16-F13': {
    title: 'Validation error exposure',
    behaviour:
      'The message is in a role="alert" element that the input points to with aria-describedby.',
    props: { invalid: true, errorMessage: 'Pick a later date.', now },
  },
  'DATE-A16-F19': {
    title: 'Header navigation names',
    behaviour: 'The arrow buttons have names, here customised.',
    props: {
      prevLabel: 'Go back a month',
      nextLabel: 'Go forward a month',
      now,
    },
  },
  'DATE-A16-F20': {
    title: 'Accessible month and year views',
    behaviour: 'Month and year grids use the same grid and cell semantics.',
    props: { startView: 'month', now },
  },
  'DATE-A16-F22': {
    title: 'Inline calendar is not a dialog',
    behaviour: 'The inline calendar has a grid and no dialog role.',
    props: { now },
  },
  'DATE-A16-F24': {
    title: 'Localised accessibility strings',
    behaviour: 'Arrow names and day names follow the Spanish catalog.',
    props: { locale: 'es-ES', localizedUi: true, now },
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
