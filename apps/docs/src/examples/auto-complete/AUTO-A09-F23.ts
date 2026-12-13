import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F23',
  'Touch and virtual keyboard behaviour',
  'touchAutofill switches to ghost on touch devices; ghostTapToAccept accepts on tap.',
  [
    ['touchAutofill', 'ghost'],
    ['ghostTapToAccept', true],
    ['enterAction', 'done'],
    ['autoCorrect', 'off'],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Barranquilla', 'Cali'];
    },
  },
);
