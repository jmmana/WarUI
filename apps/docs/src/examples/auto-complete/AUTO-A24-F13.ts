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
  'AUTO-A24-F13',
  'PII-aware history filtering',
  'pii-filter keeps e-mails, phones, cards (Luhn) and IBANs out of the history.',
  [
    ['open-on-focus', true],
    ['free-solo', true],
    ['pii-filter', true],
  ],
  {
    actions: [
      [
        'Record a@b.co',
        async (f) => {
          f.recordRecent('a@b.co');
          return await f.getRecent();
        },
      ],
      [
        'Record 4242 4242 4242 4242',
        async (f) => {
          f.recordRecent('4242 4242 4242 4242');
          return await f.getRecent();
        },
      ],
      [
        'Record Japan',
        async (f) => {
          f.recordRecent('Japan');
          return await f.getRecent();
        },
      ],
      ['Detect', () => autoCompleteDetectPii('GB82 WEST 1234 5698 7654 32')],
    ],
    setup: (f) => {
      f.options = countries;
      f.recentSearches = {};
    },
  },
);
