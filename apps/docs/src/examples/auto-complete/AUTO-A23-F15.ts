import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import {
  AutoCompleteLabelResolver,
  AutoCompleteSharedLookup,
  autoCompleteCascade,
  autoCompleteResolveLabels,
  autoCompleteSortValue,
} from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A23-F15',
  'Multi-Level Cascading Lookups',
  'Country, Region, City: resets propagate down the whole chain.',
  [],
  {
    actions: [
      [
        'Country changes',
        () =>
          autoCompleteCascade(
            { country: 'FR', region: 'Kanto', city: 'Tokyo' },
            'country',
            [
              { field: 'country', valid: () => ['FR'] },
              { field: 'region', valid: () => ['IDF'] },
              { field: 'city', valid: () => ['Paris'] },
            ],
          ),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
