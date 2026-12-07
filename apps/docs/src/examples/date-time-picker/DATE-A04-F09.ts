import {
  check,
  pickerExample,
  select,
  text,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A04-F09',
  title: 'Fixed 6-week height',
  description: 'Every month renders six rows so the panel height is constant.',
  expectedBehavior:
    'With fixedWeeks on, February 2026 shows six rows filled with adjacent days or placeholders; off, the row count varies from four to six.',
  controls: [
    check('fixedWeeks', 'fixedWeeks', true),
    check('showAdjacentDays', 'showAdjacentDays', true),
  ],
  api: [
    {
      kind: 'Property',
      name: 'fixedWeeks',
      type: 'boolean',
      description: 'Always render six rows.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    ...{ fixedWeeks: v.fixedWeeks, showAdjacentDays: v.showAdjacentDays },
  }),
  setup(h, v) {
    void v;
    h.el.show();
    h.button('February 2026', () => {
      h.el.goToMonth(2026, 2);
    });
  },
});
