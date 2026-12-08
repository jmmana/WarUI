import type { Feature } from './datetime-feature.js';

export const weekDemos: Record<string, Feature> = {
  'DATE-A11-F01': {
    title: 'Locale-derived first day of week',
    behaviour:
      'With week-numbering="custom" the locale decides: Sunday in the US, Monday in Germany.',
    props: { weekNumbering: 'custom' },
    setup: (h) => {
      h.button('German locale', () => {
        h.el.locale = 'de-DE';
      });
    },
  },
  'DATE-A11-F02': {
    title: 'Explicit first day of week',
    behaviour: 'The week starts on Saturday whatever the locale says.',
    props: { firstDayOfWeek: 6 },
  },
  'DATE-A11-F03': {
    title: 'Narrow, short or long weekday headers',
    behaviour: 'Use the buttons to change the header width.',
    props: { weekdayFormat: 'narrow' },
    setup: (h) => {
      for (const width of ['narrow', 'short', 'long'] as const)
        h.button(width, () => {
          h.el.weekdayFormat = width;
        });
    },
  },
  'DATE-A11-F04': {
    title: 'Custom weekday header formatter',
    behaviour: 'Headers are produced by your function from the weekday number.',
    props: { weekdayFormatter: (day: number) => `D${day}` },
  },
  'DATE-A11-F08': {
    title: 'Week number column',
    behaviour: 'Each row starts with its week number.',
    props: { showWeekNumbers: true },
  },
  'DATE-A11-F09': {
    title: 'ISO or locale week numbering',
    behaviour:
      'January 2023 begins in ISO week 52 but in US week 1; switch to compare.',
    props: {
      showWeekNumbers: true,
      weekNumberMode: 'iso',
      defaultValue: '2023-01-05',
    },
    setup: (h) => {
      h.button('Locale rule', () => {
        h.el.weekNumberMode = 'locale';
      });
    },
  },
  'DATE-A11-F11': {
    title: 'Week number header label',
    behaviour: 'The column is headed "CW".',
    props: { showWeekNumbers: true, weekNumberHeaderLabel: 'CW' },
  },
  'DATE-A11-F12': {
    title: 'Custom week number formatter',
    behaviour: 'Week cells show "S" plus the day the row starts on.',
    props: {
      showWeekNumbers: true,
      weekNumberFn: (dates: Date[]) => `S${dates[0]?.getUTCDate()}`,
    },
  },
  'DATE-A11-F13': {
    title: 'Click a week number to select the week',
    behaviour: 'Clicking a number selects that whole week.',
    props: {
      mode: 'week',
      format: 'yyyy-MM-dd',
      showWeekNumbers: true,
      selectWeekOnWeekNumberClick: true,
    },
  },
  'DATE-A11-F18': {
    title: 'Week events and payload',
    behaviour:
      'A week-number click reports number, year, usable days and blocked days.',
    props: {
      showWeekNumbers: true,
      selectWeekOnWeekNumberClick: true,
      disabledDates: ['2024-03-13'],
    },
    setup: (h) => {
      h.el.addEventListener('war-week-number-click', (event) => {
        const d = (
          event as CustomEvent<{
            weekNumber: number;
            dates: Date[];
            disabledDates: Date[];
          }>
        ).detail;
        h.log(
          `week ${d.weekNumber}: ${d.dates.length} usable, ${d.disabledDates.length} blocked`,
        );
      });
    },
    script: "picker.addEventListener('war-week-number-click', handle);",
  },
};
