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
  'AUTO-A23-F20',
  'Shared Lookup Cache Across Rows and Columns',
  'One shared lookup answers repeated queries from cache.',
  [],
  {
    actions: [
      [
        'Query twice',
        async () => {
          const s = new AutoCompleteSharedLookup<number>(async () => [
            { key: 1, label: 'Germany' },
          ]);
          await s.query('g');
          await s.query('g');
          return { hits: s.hits, misses: s.misses };
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
