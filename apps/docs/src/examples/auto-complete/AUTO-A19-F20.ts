import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F20',
  'Orientation change and viewport resize while open',
  'presentationLockWhileOpen keeps the sheet stable while it is open.',
  [
    ['presentationMode', 'auto'],
    ['presentationLockWhileOpen', true],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Barranquilla', 'Cali', 'Lima', 'Quito'];
    },
  },
);
