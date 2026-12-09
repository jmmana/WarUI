import {
  check,
  pickerExample,
  select,
  text,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A04-F11',
  title: 'Locale-based week numbering',
  description:
    'Week numbers follow the locale rule, with a configurable minimal days in the first week or a custom function.',
  expectedBehavior:
    'With Sunday start and minimalDaysInFirstWeek 1, the row with 1 January is week 1. A custom function overrides the numbers.',
  controls: [
    select('minimalDaysInFirstWeek', 'minimalDaysInFirstWeek', '1', [
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
    ]),
    check('custom', 'custom weekNumberFn', false),
  ],
  api: [
    {
      kind: 'Property',
      name: 'minimalDaysInFirstWeek',
      type: 'number',
      description: 'Days needed for the first week of the year.',
    },
    {
      kind: 'Property',
      name: 'weekNumberFn',
      type: '(dates: Date[]) => number | string',
      description: 'Overrides the computed number.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    ...{
      showWeekNumbers: true,
      weekNumberMode: 'locale',
      firstDayOfWeek: 0,
      minimalDaysInFirstWeek: Number(v.minimalDaysInFirstWeek),
      ...(v.custom
        ? { weekNumberFn: (dates: Date[]) => `W${String(dates.length)}` }
        : {}),
    },
  }),
  setup(h, v) {
    void v;
    h.el.show();
    h.button('January 2022', () => {
      h.el.goToMonth(2022, 1);
    });
  },
});
