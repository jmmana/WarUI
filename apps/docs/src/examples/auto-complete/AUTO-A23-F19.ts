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
  'AUTO-A23-F19',
  'Paste and Fill-Down with Label-to-Key Resolution',
  'Pasted labels resolve to keys; unmatched text is reported, not stored.',
  [],
  {
    actions: [
      [
        'Paste Germany, Narnia',
        () =>
          autoCompleteResolveLabels(
            ['Germany', 'Narnia'],
            countries.map((c, i) => ({ key: i, label: c })),
          ),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
