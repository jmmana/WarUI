import {
  check,
  pickerExample,
  select,
  text,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A04-F05',
  title: 'Selectable adjacent-month days',
  description:
    'Adjacent days can be selected, optionally moving the view to their month.',
  expectedBehavior:
    'Clicking a trailing day selects it. With navigation on, the view moves to its month and a view-change follows the value change. With selection off, adjacent cells are disabled.',
  controls: [
    check('selectAdjacentDays', 'selectAdjacentDays', true),
    check('navigateOnAdjacentSelect', 'navigateOnAdjacentSelect', true),
  ],
  api: [
    {
      kind: 'Property',
      name: 'selectAdjacentDays',
      type: 'boolean',
      description: 'Adjacent days are clickable.',
    },
    {
      kind: 'Property',
      name: 'navigateOnAdjacentSelect',
      type: 'boolean',
      description: 'Selecting one shows its month.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    ...{
      selectAdjacentDays: v.selectAdjacentDays,
      navigateOnAdjacentSelect: v.navigateOnAdjacentSelect,
    },
  }),
  setup(h, v) {
    void v;
    h.el.show();
  },
});
