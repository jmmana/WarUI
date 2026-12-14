import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F05',
  'Visual variants: outlined, filled, borderless',
  'Each variant has its own surface and keeps the focus ring.',
  [['variant', 'filled']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.value = ['Apple', 'Banana'];
    },
    actions: [
      [
        'Outlined',
        (f) => {
          f.variant = 'outlined';
        },
      ],
      [
        'Filled',
        (f) => {
          f.variant = 'filled';
        },
      ],
      [
        'Borderless',
        (f) => {
          f.variant = 'borderless';
        },
      ],
    ],
  },
);
