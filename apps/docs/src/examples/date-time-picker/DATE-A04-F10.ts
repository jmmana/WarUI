import {
  check,
  pickerExample,
  select,
  text,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A04-F10',
  title: 'ISO 8601 week numbers',
  description:
    "A leading column shows ISO week numbers computed from each row's Thursday.",
  expectedBehavior:
    'For January 2021 the first row shows 53. With a non-Monday start the Thursday rule applies and a warning is logged.',
  controls: [
    check('showWeekNumbers', 'showWeekNumbers', true),
    select('weekNumberMode', 'weekNumberMode', 'iso', ['iso', 'locale']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'showWeekNumbers',
      type: 'boolean',
      description: 'Shows the week number column.',
    },
    {
      kind: 'Property',
      name: 'weekNumberMode',
      type: "'iso' | 'locale'",
      description: 'Numbering rule.',
    },
    {
      kind: 'Property',
      name: 'weekNumberHeaderLabel',
      type: 'string',
      description: 'Header of the column.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    ...{ showWeekNumbers: v.showWeekNumbers, weekNumberMode: v.weekNumberMode },
  }),
  setup(h, v) {
    void v;
    h.el.show();
    h.button('January 2021', () => {
      h.el.goToMonth(2021, 1);
    });
  },
});
