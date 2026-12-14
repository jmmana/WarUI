import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteGenerateOptions } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A25-F11',
  'Seeded fake data generator',
  'The same seed always generates the same options.',
  [],
  {
    actions: [
      [
        'Seed 7, 5 people',
        () =>
          autoCompleteGenerateOptions({ count: 5, seed: 7, shape: 'people' }),
      ],
      [
        'Seed 7 again',
        () =>
          autoCompleteGenerateOptions({ count: 5, seed: 7, shape: 'people' }),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
