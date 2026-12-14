import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteVisualVariants } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A25-F19',
  'Theme, density, RTL and zoom baseline variants',
  'Every theme, density, direction and zoom combination as a baseline matrix.',
  [],
  {
    actions: [['Variants', () => autoCompleteVisualVariants()]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
