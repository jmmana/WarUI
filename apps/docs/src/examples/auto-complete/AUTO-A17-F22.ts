import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A17-F22',
  'Unstyled mode',
  'unstyled drops the built-in look and keeps the structure for your own CSS.',
  [['unstyled', true]],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
