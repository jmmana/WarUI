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
  'AUTO-A24-F18',
  'Paste sanitization: invisible and control characters',
  'The pipeline strips zero-width, bidi and control characters.',
  [['max-query-length', '40']],
  {
    actions: [
      [
        'Sanitize sample',
        () =>
          autoCompleteSanitizePaste('Ger\u200Bmany\u202E\u0007', {
            maxLength: 40,
          }),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
