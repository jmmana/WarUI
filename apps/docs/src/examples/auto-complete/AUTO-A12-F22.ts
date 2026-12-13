import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F22',
  'Positioning strategy in transformed, zoomed and fixed contexts',
  'positionStrategy fixed anchors the list to the viewport so a transformed parent cannot clip it.',
  [['positionStrategy', 'fixed']],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
