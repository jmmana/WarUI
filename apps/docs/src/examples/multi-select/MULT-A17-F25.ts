import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F25',
  'Motion tokens and reduced motion',
  'reduced-motion always switches animation off for every part.',
  [['reduced-motion', 'always']],
  {
    setup: (f) => {
      f.options = Array.from({ length: 30 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 2', 'Option 3'];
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
