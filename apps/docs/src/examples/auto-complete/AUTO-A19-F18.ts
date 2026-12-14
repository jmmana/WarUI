import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F18',
  'Dismiss keyboard on results scroll',
  'hideKeyboardOnScroll blurs the input when the results are scrolled by touch.',
  [
    ['presentationMode', 'sheet'],
    ['hideKeyboardOnScroll', true],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Barranquilla', 'Cali', 'Lima', 'Quito'];
    },
  },
);
