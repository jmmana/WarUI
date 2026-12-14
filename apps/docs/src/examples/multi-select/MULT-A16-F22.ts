import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F22',
  'Reduced motion for state transitions',
  'reduced-motion always removes animation from the field.',
  [['reduced-motion', 'always']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [
      [
        'Never',
        (f) => {
          f.reducedMotion = 'never';
        },
      ],
      [
        'Always',
        (f) => {
          f.reducedMotion = 'always';
        },
      ],
    ],
  },
);
