import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F15',
  'Placement-Aware Open/Close Animations',
  'animation scale grows from the side nearest the input, also when flipped.',
  [['animation', 'scale']],
  {
    actions: [['Reposition', (f) => f.reposition()]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
