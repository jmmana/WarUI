import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const watch = (h: Harness, names: readonly string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};

const months = (extra: Record<string, unknown> = {}) => ({
  numberOfMonths: 2,
  selection: 'range',
  defaultValue: undefined,
  viewDate: Date.UTC(2024, 2, 15),
  ...extra,
});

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
  'DATE-A04-F16': {
    title: 'Navigation step and fast-jump buttons',
    behaviour:
      'The single arrows move one month and the double arrows one year; change the step to a quarter.',
    props: { showFastJump: true },
    setup: (h) => {
      watch(h, ['navigation']);
      h.button('Step of 3 months', () => {
        h.el.navigationStep = 3;
      });
    },
  },
  'DATE-A04-F17': {
    title: 'Multi-month side-by-side panels',
    behaviour:
      'Two consecutive months; the arrows move both and a range can span the two panels.',
    props: months(),
    setup: (h) => {
      watch(h, ['range-change']);
      h.button('Three months', () => {
        h.el.numberOfMonths = 3;
      });
    },
  },
  'DATE-A04-F18': {
    title: 'Stacked panels and responsive orientation',
    behaviour:
      'Narrow the container below 600px and the panels stack; or force a vertical layout.',
    props: months({ responsiveBreakpoint: 600 }),
    setup: (h) => {
      // The container is measured, so it must not shrink to fit the picker.
      h.el.parentElement!.style.width = '100%';
      h.button('Narrow container', () => {
        const box = h.el.parentElement!;
        box.style.maxWidth = box.style.maxWidth ? '' : '360px';
      });
      h.button('Force vertical', () => {
        h.el.panelOrientation = 'vertical';
      });
    },
  },
  'DATE-A22-F05': {
    title: 'Multi-month inline layout',
    behaviour:
      'Each day appears once across the months; paged navigation moves a whole page.',
    props: months({ showInput: false }),
    setup: (h) => {
      h.button('Paged navigation', () => {
        h.el.pagedNavigation = true;
      });
    },
  },
  'DATE-A14-F16': {
    title: 'Multi-month view ordering in RTL',
    behaviour:
      'In right-to-left the first month sits on the right and focus crosses panels leftward.',
    props: months({ locale: 'he-IL' }),
    setup: (h) => {
      h.el.setAttribute('dir', 'rtl');
      h.button('Toggle direction', () => {
        h.el.setAttribute('dir', h.el.dir === 'rtl' ? 'ltr' : 'rtl');
      });
    },
  },
};
