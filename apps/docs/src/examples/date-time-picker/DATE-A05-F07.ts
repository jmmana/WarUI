import {
  check,
  pickerExample,
  select,
  text,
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
  ],
  api: [
    {
      kind: 'Property',
      name: 'monthValueAnchor',
      type: "'start' | 'end'",
      description: 'Boundary stored for a month.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    valueType: 'date',
    ...{ mode: 'month', monthValueAnchor: v.monthValueAnchor },
  }),
  setup(h, v) {
    void v;
    h.el.show();
  },
});
