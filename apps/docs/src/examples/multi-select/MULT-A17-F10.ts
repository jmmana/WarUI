import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F10',
  'Typography, radius, spacing and motion foundations',
  'Foundation tokens such as --war-radius-md reach the field through the shared scale.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 30 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 2', 'Option 3'];
    },
    actions: [
      [
        'Apply token',
        (f) => {
          f.style.setProperty('--war-radius-md', '0');
        },
      ],
      [
        'Reset',
        (f) => {
          f.style.removeProperty('--war-radius-md');
        },
      ],
    ],
  },
);
