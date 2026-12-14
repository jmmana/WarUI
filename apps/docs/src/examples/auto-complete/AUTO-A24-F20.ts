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
  'AUTO-A24-F20',
  'Length limits and oversized-paste handling',
  'max-query-length 8: oversized pastes are cut at a grapheme boundary.',
  [['max-query-length', '8']],
  {
    actions: [
      [
        'Truncate vs reject',
        () => ({
          truncate: autoCompleteSanitizePaste('abcdefghijkl', { maxLength: 8 })
            .text,
          reject: autoCompleteSanitizePaste('abcdefghijkl', {
            maxLength: 8,
            overflow: 'reject',
          }).text,
        }),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
