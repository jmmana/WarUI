import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F09',
  'Tab key commit policy',
  'tab-behavior commit selects the active option before focus moves on.',
  [['tab-behavior', 'commit']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
