import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const watch = (h: Harness, names: readonly string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const now = () => Date.UTC(2024, 2, 21, 12);

export const viewDemos: Record<string, Feature> = {
  'DATE-A04-F01': {
    title: 'Day grid with previous and next month navigation',
    behaviour:
      'The header names the month. Next shows April 2024 and Previous goes back; the labels are customised.',
    props: { prevLabel: 'Earlier month', nextLabel: 'Later month', now },
    setup: (h) => watch(h, ['navigation']),
  },
  'DATE-A04-F02': {
    title: 'Displayed month independent of the selected value',
    behaviour:
      'The value is March 10 but viewDate shows August 2024. "Show August" moves the panel only; the value stays.',
    props: {
      defaultValue: '2024-03-10',
      viewDate: new Date(Date.UTC(2024, 7, 5)),
    },
    setup: (h) => {
      h.button('Show December', () => {
        h.el.viewDate = new Date(Date.UTC(2024, 11, 5));
      });
    },
  },
  'DATE-A04-F03': {
    title: 'Month grid view',
    behaviour:
      'Twelve months of 2024 are shown. Pick one to drill into its days; Previous and Next step by year.',
    props: { startView: 'month' },
    setup: (h) => watch(h, ['view-change']),
  },
  'DATE-A04-F04': {
    title: 'Year grid view',
    behaviour:
      'A page of years around 2024. Previous and Next move by one page; pick a year to see its months.',
    props: { startView: 'year' },
    setup: (h) => watch(h, ['view-change']),
  },
  'DATE-A04-F05': {
    title: 'Decade grid view',
    behaviour:
      'The century is shown as decades. Pick a decade to see its years.',
    props: { startView: 'decade' },
    setup: (h) => watch(h, ['view-change']),
  },
  'DATE-A04-F08': {
    title: 'Drill down and roll up through the header',
    behaviour:
      'Click the header title to go from days to months to years; pick a cell to go back down. The event log shows each step.',
    setup: (h) => watch(h, ['view-change', 'header-title-click']),
  },
  'DATE-A04-F09': {
    title: 'Configurable starting view',
    behaviour:
      'The popup opens on the year grid. Closing and reopening it starts there again.',
    props: { display: 'popup', startView: 'year' },
  },
  'DATE-A04-F10': {
    title: 'Month-only picker with minView and maxView',
    behaviour:
      'Only months and years are offered: clicking a month selects it instead of showing days.',
    props: {
      mode: 'month',
      startView: 'month',
      minView: 'month',
      maxView: 'year',
      defaultValue: undefined,
    },
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A04-F13': {
    title: 'Jump to today',
    behaviour:
      'The panel starts in 2027. "Today" returns to March 2024, the simulated current day.',
    props: {
      showTodayButton: true,
      todayLabel: 'Today',
      now,
      viewDate: new Date(Date.UTC(2027, 5, 1)),
    },
  },
  'DATE-A04-F14': {
    title: 'Navigation bounds from min and max',
    behaviour:
      'Only March to May 2024 can be reached; months outside the bounds are not shown.',
    props: { min: '2024-03-01', max: '2024-05-31', defaultValue: '2024-03-15' },
  },
  'DATE-A04-F24': {
    title: 'Programmatic navigation methods and events',
    behaviour:
      'The buttons call navigate(), goToMonth(), goToToday() and setView(); each logs the same events as a click.',
    props: { now },
    setup: (h) => {
      watch(h, ['navigation', 'view-change']);
      h.button('navigate next', () => h.el.navigate('next'));
      h.button('navigate previous', () => h.el.navigate('previous'));
      h.button('goToMonth(2025, 1)', () => void h.el.goToMonth(2025, 1));
      h.button('goToToday()', () => h.el.goToToday());
      h.button('setView month', () => void h.el.setView('month'));
    },
  },
  'DATE-A04-F25': {
    title: 'Localised navigation header',
    behaviour:
      'The header and weekday names are German; the week starts on Monday.',
    props: { locale: 'de-DE', now },
  },
};
