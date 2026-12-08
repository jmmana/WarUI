import { inForm, type Feature } from './datetime-feature.js';

const today = 1710460800000; // 2024-03-15, a Friday
const range = (presets: unknown, extra: Record<string, unknown> = {}) => ({
  selection: 'range',
  defaultValue: undefined,
  today,
  viewDate: today,
  presets,
  ...extra,
});
const rolling = ['last:7:day', 'last:14:day', 'last:30:day', 'last:90:day'];

export const presetDemos: Record<string, Feature> = {
  'DATE-A09-F01': {
    title: 'Single-date shortcuts: Today, Yesterday, Tomorrow',
    behaviour: 'Pick a shortcut and the input shows that day.',
    props: {
      today,
      defaultValue: undefined,
      viewDate: today,
      presets: ['today', 'yesterday', 'tomorrow'],
    },
  },
  'DATE-A09-F02': {
    title: 'Rolling range presets: Last 7 / 14 / 30 / 90 days',
    behaviour: 'Each button selects a window that ends today.',
    props: range(rolling),
  },
  'DATE-A09-F03': {
    title: 'Calendar-period presets: this and last week and month',
    behaviour: 'The presets select whole weeks and months.',
    props: range([
      'this:week',
      'previous:week',
      'this:month',
      'previous:month',
    ]),
  },
  'DATE-A09-F04': {
    title: 'Quarter-to-date and year-to-date presets',
    behaviour: 'The ranges start with the period and end today.',
    props: range(['todate:month', 'todate:quarter', 'todate:year']),
  },
  'DATE-A09-F05': {
    title: 'Preset panel layout: side, footer or hidden',
    behaviour: 'Use the buttons to move or hide the preset list.',
    props: range(rolling),
    setup: ({ el, button }) => {
      for (const layout of ['side', 'footer', 'hidden'] as const)
        button(layout, () => {
          el.presetLayout = layout;
        });
    },
  },
  'DATE-A09-F06': {
    title: 'Active preset indication',
    behaviour: 'The preset that equals the value is shown pressed.',
    props: range(rolling, {
      defaultRangeValue: { start: '2024-03-09', end: '2024-03-15' },
    }),
  },
  'DATE-A09-F07': {
    title: 'Custom static preset list',
    behaviour: 'Presets can carry their own label and dates.',
    props: range([
      {
        id: 'sprint',
        label: 'Sprint 5',
        resolve: () => ({ start: '2024-03-04', end: '2024-03-15' }),
      },
    ]),
  },
  'DATE-A09-F08': {
    title: 'Dynamic presets resolved at open time',
    behaviour: 'Move the reference day and the same preset gives new dates.',
    props: range([
      {
        id: 'sofar',
        label: 'This month so far',
        resolve: (day: string) => ({ start: `${day.slice(0, 8)}01`, end: day }),
      },
    ]),
    setup: ({ el, button }) => {
      button('Next week', () => {
        el.today = today + 7 * 86_400_000;
      });
    },
  },
  'DATE-A09-F09': {
    title: 'Preset grouping, headings and dividers',
    behaviour: 'Presets sharing a group sit under one heading.',
    props: range([
      { id: 'last:7:day', group: 'Rolling' },
      { id: 'last:30:day', group: 'Rolling' },
      { id: 'this:month', group: 'Calendar' },
    ]),
  },
  'DATE-A09-F10': {
    title: 'Presets respecting min, max and disabled dates',
    behaviour: 'A preset that would include a blocked day is disabled.',
    props: range(['last:3:day', 'last:30:day'], {
      disabledDates: ['2024-03-01'],
    }),
  },
  'DATE-A09-F11': {
    title: 'Immediate or staged preset application',
    behaviour: 'Choosing a preset only previews it until Apply is pressed.',
    props: range(rolling, { presetApply: 'staged' }),
  },
  'DATE-A09-F12': {
    title: 'Keyboard navigation and accelerator keys for presets',
    behaviour: 'Focus the list: arrows move, W and M apply.',
    props: range([
      { id: 'last:7:day', key: 'w' },
      { id: 'last:30:day', key: 'm' },
    ]),
  },
  'DATE-A09-F13': {
    title: 'Locale-aware preset labels and boundaries',
    behaviour: 'Spanish labels, and the week starts on Monday.',
    props: range(['this:week', 'last:7:day'], { locale: 'es-ES' }),
  },
  'DATE-A09-F14': {
    title: 'Reference date and time-zone-aware resolution',
    behaviour: 'The same instant is a different day in Tokyo.',
    props: range(['today'], {
      today: Date.UTC(2024, 2, 15, 20),
      mode: 'datetime',
      timeZone: 'UTC',
    }),
    setup: ({ el, button }) => {
      button('Tokyo', () => {
        el.timeZone = 'Asia/Tokyo';
      });
    },
  },
  'DATE-A09-F15': {
    title: 'Include or exclude today in trailing windows',
    behaviour: 'Last 7 days stops yesterday when today is excluded.',
    props: range(['last:7:day'], { presetExcludeToday: true }),
  },
  'DATE-A09-F16': {
    title: 'Fiscal year and fiscal quarter presets',
    behaviour: 'The fiscal year starts in July.',
    props: range(['fiscal:year', 'fiscal:quarter'], {
      fiscalYearStartMonth: 7,
    }),
  },
  'DATE-A09-F17': {
    title: 'Relative value storage mode',
    behaviour: 'The value is kept as an expression and rolls with the day.',
    props: range(rolling, { presetValueMode: 'relative' }),
    setup: ({ el, button }) => {
      button('Tomorrow arrives', () => {
        el.today = today + 86_400_000;
      });
    },
  },
  'DATE-A09-F18': {
    title: 'Relative expression format and serialisation',
    behaviour: 'Submit sends the expression, not the dates.',
    props: range(rolling, { presetValueMode: 'relative' }),
    setup: (h) => {
      inForm(h);
    },
  },
  'DATE-A09-F19': {
    title: 'Rehydration and day-rollover re-resolution',
    behaviour: 'A stored expression is resolved again for the current day.',
    props: range(rolling, { relativeValue: 'last:7:day' }),
    setup: ({ el, button }) => {
      button('Next day', () => {
        el.today = today + 86_400_000;
      });
    },
  },
  'DATE-A09-F20': {
    title: 'Pin a relative value to absolute dates',
    behaviour: 'Pin freezes the dates; they stop rolling.',
    props: range(rolling, { relativeValue: 'last:7:day' }),
    setup: ({ el, button }) => {
      button('Pin', () => {
        el.pinRelative();
      });
      button('Next day', () => {
        el.today = today + 86_400_000;
      });
    },
  },
  'DATE-A09-F21': {
    title: "Custom 'Last N units' builder",
    behaviour: 'Type a number, choose a unit and press Apply.',
    props: range(['today'], { presetBuilder: true }),
  },
  'DATE-A09-F22': {
    title: 'Resolved-range hints and preset descriptions',
    behaviour: 'Each button shows the dates it would select.',
    props: range(
      [{ id: 'last:7:day', description: 'Seven days ending today' }],
      { presetHints: true },
    ),
  },
  'DATE-A09-F23': {
    title: 'Preset events and cancellable selection',
    behaviour: 'The 90-day preset is cancelled by a listener.',
    props: range(rolling),
    setup: ({ el, log }) => {
      el.addEventListener('war-before-preset', (event) => {
        if (
          (event as CustomEvent<{ id: string }>).detail.id === 'last:90:day'
        ) {
          event.preventDefault();
          log('90 days refused');
        }
      });
    },
  },
  'DATE-A09-F24': {
    title: 'Responsive preset panel on small screens',
    behaviour: 'In the mobile layout the presets become a scrolling strip.',
    props: range(rolling, { variant: 'mobile' }),
  },
  'DATE-A09-F25': {
    title: "Preset-only compact mode with 'Custom range'",
    behaviour: 'The calendar appears only after Custom range.',
    props: range(rolling, { presetCompact: true }),
  },
  'DATE-A09-F26': {
    title: 'Programmatic preset API',
    behaviour: 'Code can apply a preset and read the active one.',
    props: range(rolling),
    setup: ({ el, button, log }) => {
      button('Apply from code', () => {
        el.applyPreset('last:14:day');
        log(`active: ${el.getActivePreset()}`);
      });
    },
  },
  'DATE-A09-F27': {
    title: 'Shareable filter state in the URL',
    behaviour: 'The chosen expression appears in the address as ?period=.',
    props: range(rolling, {
      presetValueMode: 'relative',
      presetUrlParam: 'period',
    }),
  },
};
