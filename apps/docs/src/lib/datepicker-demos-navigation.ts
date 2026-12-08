import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const watch = (h: Harness, names: readonly string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};

export const navigationDemos: Record<string, Feature> = {
  'DATE-A04-F11': {
    title: 'Month and year dropdown selectors',
    behaviour:
      'Pick a month or a year in the header; the arrows stay in sync. Months outside min and max are disabled.',
    props: {
      monthDropdown: true,
      yearDropdown: true,
      min: '2023-03-01',
      max: '2031-11-30',
    },
    setup: (h) => watch(h, ['view-change']),
  },
  'DATE-A04-F12': {
    title: 'Year dropdown range configuration',
    behaviour:
      'The year list is ten years around today. Switch to a fixed range, newest first.',
    props: {
      yearDropdown: true,
      yearRange: { relative: [-10, 10] },
      today: Date.UTC(2024, 2, 15),
    },
    setup: (h) => {
      h.button('1950 to 2024, newest first', () => {
        h.el.yearRange = [1950, 2024];
        h.el.yearOrder = 'desc';
      });
    },
  },
};
