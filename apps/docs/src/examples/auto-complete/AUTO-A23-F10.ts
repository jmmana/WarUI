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
  'AUTO-A23-F10',
  'Resolving Stored Keys Not in the Loaded List',
  'A resolver fetches labels for keys outside the loaded page, in batches, without raw ids.',
  [],
  {
    actions: [
      [
        'Resolve keys 7 and 9',
        async () => {
          const r = new AutoCompleteLabelResolver<number>(async (keys) =>
            keys.map((k) => ({ key: k, label: `Item ${k}` })),
          );
          return [...(await r.resolve([7, 9])).entries()];
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
