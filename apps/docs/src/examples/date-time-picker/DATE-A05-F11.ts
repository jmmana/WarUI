import {
  check,
  pickerExample,
  select,
  text,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A05-F11',
  title: 'Max view limit',
  description:
    'maxView stops drill-up; the title button is disabled at the limit.',
  expectedBehavior:
    'With maxView month, the title cannot go above the month view.',
  controls: [
    select('maxView', 'maxView', 'year', [
      'month',
      'quarter',
      'year',
      'decade',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'maxView',
      type: 'ViewName',
      description: 'Highest view reachable.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    valueType: 'date',
    // Only mode "quarter" has a quarter view.
    mode: v.maxView === 'quarter' ? 'quarter' : 'date',
    maxView: v.maxView,
  }),
  setup(h, v) {
    void v;
    h.el.show();
  },
});
