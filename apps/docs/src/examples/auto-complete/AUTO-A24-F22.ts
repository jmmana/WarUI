import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import {
  autoCompleteBudgetedFilter,
  autoCompleteDetectPii,
  autoCompleteSanitizePaste,
  autoCompleteSpoofCheck,
  autoCompleteUrlAllowed,
  autoCompleteValidateRanges,
} from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A24-F22',
  'Homoglyph and bidi spoofing indicators in suggestions',
  'Labels mixing Latin and Cyrillic, or with bidi controls, are flagged.',
  [],
  {
    actions: [
      [
        'Check labels',
        () =>
          ['paypal', 'p\u0430ypal', 'a\u202Eb'].map((l) =>
            autoCompleteSpoofCheck(l),
          ),
      ],
    ],
    setup: (f) => {
      f.options = ['paypal', 'p\u0430ypal', 'a\u202Eb'];
    },
  },
);
