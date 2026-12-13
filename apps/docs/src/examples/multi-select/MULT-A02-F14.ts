import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A02-F14',
  'Immutable updates and change detection',
  'Mutating the array in place needs refreshOptions(); replacing the reference does not.',
  [],
  {
    setup: (f) => {
      f.options = ['Austria', 'Belgium'];
    },
    actions: [
      [
        'Mutate and refresh',
        (f) => {
          (f.options as string[]).push('Chile');
          f.refreshOptions();
          return { count: (f.options as string[]).length };
        },
      ],
    ],
  },
);
