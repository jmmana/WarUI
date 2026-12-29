import {
  check,
  pickerExample,
  select,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A05-F07',
  title: 'Month as terminal selection view',
  description:
    'In month mode, picking a month commits a value anchored to the start or end of the month.',
  expectedBehavior:
    'The month view is the last view. The value is the first or last instant of the month.',
  controls: [
    select('monthValueAnchor', 'monthValueAnchor', 'start', ['start', 'end']),
    check('closeOnSelect', 'closeOnSelect', true),
  ],
  api: [
    {
      kind: 'Property',
      name: 'monthValueAnchor',
      type: "'start' | 'end'",
      description: 'Boundary stored for a month.',
    },
  ],
  attributes: [],
  props: (v) => ({
    valueType: 'date',
    ...{ mode: 'month', monthValueAnchor: v.monthValueAnchor, closeOnSelect: v.closeOnSelect },
  }),
  setup(h, v) {
    void v;
    h.el.show();
  },
});
