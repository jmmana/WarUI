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
  'AUTO-A23-F23',
  'Sorting, Filtering and Export by Display Text',
  'Sort values come from labels by default, keys on request.',
  [],
  {
    actions: [
      [
        'Sort values',
        () => ({
          label: autoCompleteSortValue({ key: 2, label: 'Japan' }),
          key: autoCompleteSortValue({ key: 2, label: 'Japan' }, 'key'),
        }),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
