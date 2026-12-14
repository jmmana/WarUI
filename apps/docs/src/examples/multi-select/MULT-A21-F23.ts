import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F23',
  'Theming tokens across adapters',
  'The same --war-multiselect-* tokens style the field in every adapter.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
    },
    actions: [
      [
        'Apply',
        (f) => {
          f.style.setProperty('--war-multiselect-panel-radius', '0.75rem');
        },
      ],
      [
        'Reset',
        (f) => {
          f.style.removeProperty('--war-multiselect-panel-radius');
        },
      ],
    ],
  },
);
