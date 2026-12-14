import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F23',
  'Custom anchor element',
  'anchorElement input aligns the list to the input instead of the whole field row.',
  [
    ['anchorElement', 'input'],
    ['label', 'City'],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
