import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A26-F03',
  'Generated API reference linked to the example',
  'The reference lists each property, event, method and CSS part of the element, generated from its documentation comments.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
    },
  },
);
