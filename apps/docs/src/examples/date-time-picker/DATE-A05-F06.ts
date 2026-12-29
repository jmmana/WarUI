import {
  pickerExample,
  select,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A05-F06',
  title: 'Configurable start view',
  description: 'The view shown when the panel opens.',
  expectedBehavior: 'Changing startView reopens the panel on that view.',
  controls: [
    select('startView', 'startView', 'month', [
      'day',
      'month',
      'quarter',
      'year',
      'decade',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'startView',
      type: 'ViewName',
      description: 'View shown on open.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    valueType: 'date',
    ...{ mode: 'date', startView: v.startView, showQuarterView: true },
  }),
  setup(h, v) {
    void v;
    h.el.show();
  },
});
