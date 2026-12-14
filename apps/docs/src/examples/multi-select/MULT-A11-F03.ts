import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A11-F03',
  'Variable item heights with measurement',
  'Rows get a height from a function and the list keeps the visible row anchored.',
  [
    ['virtual-scroll', true],
    ['measure-options', true],
  ],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 30000 },
        (_, i) => `Item ${String(i).padStart(6, '0')}`,
      );
      f.estimatedOptionHeight = 40;
      f.optionHeight = (_label, i) => 32 + (i % 4) * 12;
    },
    actions: [
      ['Jump to 25,000', (f) => f.scrollToOption(25000, 'start')],
      [
        'Show',
        (f) => {
          f.show();
        },
      ],
    ],
  },
);
