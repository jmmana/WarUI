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
  'AUTO-A23-F14',
  'Dependent Value Reset Policy on Parent Change',
  'keep-if-valid clears City when the new Country does not contain it.',
  [],
  {
    actions: [
      [
        'Parent changes to FR',
        () =>
          autoCompleteCascade({ country: 'FR', city: 'Tokyo' }, 'country', [
            { field: 'country', valid: () => ['FR', 'JP'] },
            {
              field: 'city',
              valid: (r) => (r.country === 'FR' ? ['Paris'] : ['Tokyo']),
            },
          ]),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
