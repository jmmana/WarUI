import {
  check,
  pickerExample,
  select,
  text,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A04-F06',
  title: 'Configurable first day of week',
  description: 'The grid starts on the chosen weekday.',
  expectedBehavior:
    'The header and day placement rotate to the chosen weekday and the selection is kept.',
  controls: [
    select('firstDayOfWeek', 'firstDayOfWeek', '1', [
      '0',
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'firstDayOfWeek',
      type: 'number',
      description: '0 (Sunday) to 6; other values warn and are ignored.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    ...{ firstDayOfWeek: Number(v.firstDayOfWeek) },
  }),
  setup(h, v) {
    void v;
    h.el.show();
  },
});
