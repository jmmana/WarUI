import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F25',
  'Typeahead Behaviour Presets',
  'preset search bundles ghost text with preserve-typed casing.',
  [['preset', 'search']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
