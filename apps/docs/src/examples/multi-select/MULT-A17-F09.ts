import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F09',
  'Size and density scales',
  'size and density scale height, type and option padding together.',
  [['size', 'lg']],
  {
    setup: (f) => {
      f.options = Array.from({ length: 30 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 2', 'Option 3'];
    },
    actions: [
      [
        'sm',
        (f) => {
          f.size = 'sm';
        },
      ],
      [
        'md',
        (f) => {
          f.size = 'md';
        },
      ],
      [
        'lg',
        (f) => {
          f.size = 'lg';
        },
      ],
      [
        'Compact',
        (f) => {
          f.density = 'compact';
        },
      ],
    ],
  },
);
