import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F20',
  'State theming via design tokens',
  'Override --war-ms-focus-ring, --war-ms-invalid-color and --war-ms-disabled-opacity on the host.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [
      [
        'Dim disabled',
        (f) => {
          f.style.setProperty('--war-ms-disabled-opacity', '0.3');
          f.disabled = true;
        },
      ],
      [
        'Reset',
        (f) => {
          f.style.removeProperty('--war-ms-disabled-opacity');
          f.disabled = false;
        },
      ],
    ],
  },
);
