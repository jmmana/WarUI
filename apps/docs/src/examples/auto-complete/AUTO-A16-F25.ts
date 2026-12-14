import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F25',
  'Forced colors and high contrast support',
  'Under forced-colors the field uses system colours for borders, the active row and focus.',
  [],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
