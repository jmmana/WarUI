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
  'AUTO-A24-F23',
  'Validated server-supplied highlight ranges',
  'Server ranges are clamped to the text and merged before rendering.',
  [],
  {
    actions: [
      [
        'Validate ranges',
        () =>
          autoCompleteValidateRanges(
            [
              [2, 5],
              [4, 9],
              [-3, 1],
              [8, 2],
            ],
            6,
          ),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
