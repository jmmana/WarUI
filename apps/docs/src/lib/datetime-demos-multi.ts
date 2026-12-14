import type { Feature } from './datetime-feature.js';
import { inForm } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const march = Date.UTC(2024, 2, 15);
const watch = (h: Harness, names: readonly string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const multi = (extra: Record<string, unknown> = {}) => ({
  selection: 'multiple',
  defaultValue: undefined,
  viewDate: march,
  today: march,
  ...extra,
});
const weeks = (extra: Record<string, unknown> = {}) =>
  multi({ mode: 'week', firstDayOfWeek: 1, ...extra });

export const multiDemos: Record<string, Feature> = {
  'DATE-A08-F01': {
    title: 'Basic multiple date selection',
    behaviour:
      'Click several days: each stays selected and dates-change lists what was added.',
    props: multi(),
    setup: (h) => watch(h, ['dates-change']),
  },
  'DATE-A08-F02': {
    title: 'Toggle semantics for selected dates',
    behaviour:
      'Clicking a selected day removes only that day; the others stay.',
    props: multi({ defaultSelectedDates: ['2024-03-12', '2024-03-15'] }),
    setup: (h) => watch(h, ['dates-change']),
  },
  'DATE-A08-F03': {
    title: 'Maximum selection count',
    behaviour:
      'Three days at most; a fourth is refused and max-selections-reached fires.',
    props: multi({ maxSelections: 3 }),
    setup: (h) => watch(h, ['dates-change', 'max-selections-reached']),
  },
  'DATE-A08-F04': {
    title: 'Minimum selection count and validation',
    behaviour:
      'At least two days stay selected: removing below the minimum is refused.',
    props: multi({
      minSelections: 2,
      defaultSelectedDates: ['2024-03-12', '2024-03-15'],
    }),
    setup: (h) => watch(h, ['dates-change']),
  },
  'DATE-A08-F05': {
    title: 'Chip display of selected values',
    behaviour: 'Each chosen day is shown as a chip below the calendar.',
    props: multi({
      showChips: true,
      defaultSelectedDates: ['2024-03-12', '2024-03-15', '2024-03-20'],
    }),
  },
  'DATE-A08-F06': {
    title: 'Removing values via chips',
    behaviour: 'The x button on a chip removes that day from the selection.',
    props: multi({
      showChips: true,
      defaultSelectedDates: ['2024-03-12', '2024-03-15', '2024-03-20'],
    }),
    setup: (h) => watch(h, ['dates-change']),
  },
  'DATE-A08-F07': {
    title: 'Overflow summary (+N more)',
    behaviour: 'Only two chips are shown; the rest collapse into "+N more".',
    props: multi({
      showChips: true,
      chipLimit: 2,
      defaultSelectedDates: [
        '2024-03-05',
        '2024-03-12',
        '2024-03-15',
        '2024-03-20',
      ],
    }),
    setup: (h) => {
      h.button('Show all', () => {
        h.el.chipLimit = undefined;
      });
      h.button('Limit to 2', () => {
        h.el.chipLimit = 2;
      });
    },
  },
  'DATE-A08-F08': {
    title: 'Value ordering rules',
    behaviour:
      'Pick days out of order: the value is sorted, or keeps the pick order when switched.',
    props: multi(),
    setup: (h) => {
      const show = () => {
        h.log(JSON.stringify(h.el.getSelectedDates()));
      };
      h.el.addEventListener('war-dates-change', show);
      h.button('Pick order', () => {
        h.el.selectionOrder = 'pick-order';
        show();
      });
      h.button('Chronological', () => {
        h.el.selectionOrder = 'chronological';
        show();
      });
    },
  },
  'DATE-A08-F09': {
    title: 'Shift-click to add a contiguous run',
    behaviour:
      'Click March 10, then Shift-click March 14: all five days are added.',
    props: multi({ modifierSelection: true }),
    setup: (h) => watch(h, ['dates-change']),
  },
  'DATE-A08-F10': {
    title: 'Keyboard model for multi-select',
    behaviour:
      'Arrow keys move focus; Space or Enter toggles the focused day; Shift+Arrow extends.',
    props: multi({ modifierSelection: true }),
    setup: (h) => watch(h, ['dates-change']),
  },
  'DATE-A08-F11': {
    title: 'Whole-week selection mode',
    behaviour: 'Clicking any day selects its whole week (Monday to Sunday).',
    props: { mode: 'week', firstDayOfWeek: 1, viewDate: march, today: march },
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A08-F12': {
    title: 'Week number column as selection handle',
    behaviour: 'Click a week number to select that whole week.',
    props: {
      showWeekNumbers: true,
      selectWeekOnWeekNumberClick: true,
      firstDayOfWeek: 1,
      viewDate: march,
      today: march,
      mode: 'week',
    },
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A08-F13': {
    title: 'Multiple weeks with toggling',
    behaviour: 'Each click adds a whole week; clicking it again removes it.',
    props: weeks(),
    setup: (h) => watch(h, ['dates-change']),
  },
  'DATE-A08-F14': {
    title: 'Max-reached replacement policy',
    behaviour:
      'With a limit of two, a third pick drops the oldest one instead of being refused.',
    props: multi({
      maxSelections: 2,
      maxSelectionsBehavior: 'replace-oldest',
    }),
    setup: (h) => watch(h, ['dates-change', 'max-selections-reached']),
  },
  'DATE-A08-F16': {
    title: 'Whole-month selection mode',
    behaviour: 'In month mode a click selects the month.',
    props: { mode: 'month', viewDate: march, today: march },
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A08-F17': {
    title: 'Multiple months selection',
    behaviour: 'Several months can be selected and toggled.',
    props: multi({ mode: 'month' }),
    setup: (h) => watch(h, ['dates-change']),
  },
  'DATE-A08-F19': {
    title: 'Selection change event with delta',
    behaviour: 'dates-change reports the full value plus added and removed.',
    props: multi({ defaultSelectedDates: ['2024-03-12'] }),
    setup: (h) => watch(h, ['dates-change']),
  },
  'DATE-A08-F20': {
    title: 'Programmatic multi-value API',
    behaviour:
      'setSelectedDates and getSelectedDates drive the selection from code.',
    props: multi(),
    setup: (h) => {
      h.button('Set 3 dates', () => {
        h.el.setSelectedDates(['2024-03-05', '2024-03-06', '2024-03-07']);
      });
      h.button('Read', () => {
        h.log(JSON.stringify(h.el.getSelectedDates()));
      });
      h.button('Clear', () => {
        h.el.setSelectedDates([]);
      });
    },
  },
  'DATE-A08-F21': {
    title: 'Clear-all and quick-pick toolbar',
    behaviour: 'Today adds today; Clear empties the whole selection.',
    props: multi({
      showTodayButton: true,
      showClearButton: true,
      defaultSelectedDates: ['2024-03-12'],
    }),
    setup: (h) => watch(h, ['dates-change']),
  },
  'DATE-A08-F22': {
    title: 'Form submission of multiple values',
    behaviour:
      'Submit the form: one entry per date, or one joined value with the toggle.',
    props: multi({
      defaultSelectedDates: ['2024-03-20', '2024-03-12', '2024-03-15'],
      name: 'dates',
    }),
    setup: (h) => {
      inForm(h);
      h.button('Toggle joined', () => {
        h.el.multiSerialization =
          h.el.multiSerialization === 'joined' ? 'repeated' : 'joined';
        h.log(`multiSerialization ${h.el.multiSerialization}`);
      });
    },
  },
  'DATE-A08-F23': {
    title: 'Custom chip template',
    behaviour: 'chipText renders each chip as, for example, "Tue 12".',
    props: multi({
      showChips: true,
      chipText: (day: string) =>
        new Date(`${day}T00:00:00Z`).toLocaleDateString('en-US', {
          weekday: 'short',
          day: 'numeric',
          timeZone: 'UTC',
        }),
      defaultSelectedDates: ['2024-03-12', '2024-03-15'],
    }),
  },
  'DATE-A08-F25': {
    title: 'Screen-reader announcements for multi-selection',
    behaviour:
      'A polite live region says how many dates are selected (and of how many allowed).',
    props: multi({ announce: true, maxSelections: 4 }),
  },
  'DATE-A08-F26': {
    title: 'Localized chips, summaries and week labels',
    behaviour: 'Chips and weekdays follow the locale; try German or Spanish.',
    props: multi({
      showChips: true,
      locale: 'de-DE',
      defaultSelectedDates: ['2024-03-12', '2024-03-15'],
    }),
    setup: (h) => {
      for (const locale of ['de-DE', 'es-MX', 'en-US'])
        h.button(locale, () => {
          h.el.locale = locale;
        });
    },
  },
};
