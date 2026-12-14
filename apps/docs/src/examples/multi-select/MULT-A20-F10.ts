import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F10',
  'Scroll to an option',
  'scrollToOption brings an option into view at the chosen alignment.',
  [['virtual-scroll', true]],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Fruit ${i + 1}`);
      f.options = Array.from({ length: 5000 }, (_, i) => `Row ${i}`);
    },
    actions: [
      [
        'Open',
        (f) => {
          f.show();
        },
      ],
      ['Row 3000 at start', (f) => f.scrollToOption(3000, 'start')],
      ['Row 10 at center', (f) => f.scrollToOption(10, 'center')],
    ],
  },
);
