import { check, pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F06',
  title: 'Quarter mode',
  description: 'Picks a quarter of a year, optionally with custom labels.',
  expectedBehavior:
    'Four quarter cells appear under a year header. Selecting Q3 displays 2024-Q3 and stores the quarter start (or end). A custom label formatter shows e.g. Jul\u2013Sep.',
  controls: [
    select('periodValue', 'periodValue', 'start', ['start', 'end']),
    check('custom', 'Custom month-range labels', false),
  ],
  api: [
    {
      kind: 'Property',
      name: 'mode',
      type: "'quarter'",
      description: 'Quarter selection.',
    },
    {
      kind: 'Property',
      name: 'periodValue',
      type: "'start' | 'end' | 'range'",
      description: 'Stored instant.',
    },
    {
      kind: 'Property',
      name: 'quarterLabelFormatter',
      type: '(q, wall) => string',
      description: 'Custom cell labels.',
    },
  ],
  attributes: [['mode', 'quarter']],
  props: (v) => ({
    mode: 'quarter',
    valueType: 'date',
    periodValue: v.periodValue,
    defaultValue: new Date('2024-08-01T00:00:00Z'),
    quarterLabelFormatter:
      v.custom === true
        ? (q: number) =>
            ['Jan–Mar', 'Apr–Jun', 'Jul–Sep', 'Oct–Dec'][q - 1] ?? ''
        : undefined,
  }),
  setup(h, v) {
    h.button('Open popup', () => {
      h.el.show();
    });
  },
});
