import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F14',
  'Full-width layout',
  'full-width fills the container.',
  [
    ['full-width', True],
    ['width-mode', 'match'],
  ],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [
      [
        'Toggle',
        (f) => {
          f.fullWidth = !f.fullWidth;
          return { fullWidth: f.fullWidth };
        },
      ],
    ],
  },
);
