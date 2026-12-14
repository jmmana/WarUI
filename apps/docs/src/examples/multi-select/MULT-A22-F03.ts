import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F03',
  'Side-effect-free packaging and separate styles',
  'Only the registration files have side effects; styles live in the component and unstyled drops them.',
  [['unstyled', true]],
  {
    setup: (f) => {
      f.options = Array.from({ length: 10 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Toggle unstyled',
        (f) => {
          f.unstyled = !f.unstyled;
          return { unstyled: f.unstyled };
        },
      ],
    ],
  },
);
