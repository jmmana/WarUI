import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F15',
  'Scroll active input into view on keyboard open',
  'scrollIntoViewOnFocus centres the field when it is focused.',
  [['scrollIntoViewOnFocus', true]],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Barranquilla', 'Cali', 'Lima', 'Quito'];
    },
  },
);
