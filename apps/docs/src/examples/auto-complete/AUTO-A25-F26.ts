import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteTestIdCollisions } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A25-F26',
  'Test ID collision and lint diagnostics',
  'Reports test ids that appear more than once under a root.',
  [],
  {
    actions: [
      [
        'Find collisions',
        (f) => autoCompleteTestIdCollisions(f.shadowRoot ?? f),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
