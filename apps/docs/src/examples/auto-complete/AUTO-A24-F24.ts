import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import {
  autoCompleteBudgetedFilter,
  autoCompleteDetectPii,
  autoCompleteSanitizePaste,
  autoCompleteSpoofCheck,
  autoCompleteUrlAllowed,
  autoCompleteValidateRanges,
} from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A24-F24',
  'ReDoS-safe filtering and a CPU time budget',
  'Queries are matched as literal text and a time budget cuts huge scans.',
  [['virtual-scroll', true]],
  {
    actions: [
      [
        'Budgeted scan',
        () => {
          const r = autoCompleteBudgetedFilter(
            Array.from({ length: 200000 }, (_, i) => i),
            (n) => n % 7 === 0,
            2,
          );
          return { found: r.items.length, complete: r.complete };
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
