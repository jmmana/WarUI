import {
  check,
  pickerExample,
  select,
  text,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A04-F04',
  title: 'Leading and trailing adjacent-month days',
  description:
    'Days of neighbouring months fill the first and last rows, or stay empty placeholders.',
  expectedBehavior:
    'With showAdjacentDays on, dimmed adjacent dates carry data-outside-month. Off, the cells are empty and the columns keep their alignment.',
  controls: [check('showAdjacentDays', 'showAdjacentDays', true)],
  api: [
    {
      kind: 'Property',
      name: 'showAdjacentDays',
      type: 'boolean',
      description: 'Shows adjacent-month days in the first and last rows.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    ...{ showAdjacentDays: v.showAdjacentDays },
  }),
  setup(h, v) {
    void v;
    h.el.show();
  },
});
