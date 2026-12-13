import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F26',
  'Custom transition extensions',
  'extend adds named guards and actions, such as closing the list when the maximum is reached.',
  [['max-selected', '3']],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Fruit ${i + 1}`);
    },
    actions: [
      [
        'Describe',
        () => ({ note: 'machine.extend({ guards, actions, on, guard })' }),
      ],
    ],
  },
);
