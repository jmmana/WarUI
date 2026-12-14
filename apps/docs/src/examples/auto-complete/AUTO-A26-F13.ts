import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteDiagnose } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A26-F13',
  'Accessibility misconfiguration warnings',
  'A missing accessible name is an error; a placeholder alone is not a name.',
  [],
  {
    actions: [
      ['No name', () => autoCompleteDiagnose({ options: ['a'] })],
      [
        'Placeholder only',
        () => autoCompleteDiagnose({ options: ['a'], placeholder: 'Search' }),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
