import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F23',
  'Focus ring tokens',
  '--war-focus-ring-width, --war-focus-ring-offset and --war-focus-ring-style restyle the ring.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 30 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 2', 'Option 3'];
    },
    actions: [
      [
        'Thick ring',
        (f) => {
          f.style.setProperty('--war-focus-ring-width', '4px');
          f.focus();
        },
      ],
      [
        'Reset',
        (f) => {
          f.style.removeProperty('--war-focus-ring-width');
        },
      ],
    ],
  },
);
