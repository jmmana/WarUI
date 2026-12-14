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
  'AUTO-A24-F05',
  'URL and attribute policy for template links and images',
  'Only allow-listed protocols pass; javascript: and data: are blocked.',
  [],
  {
    actions: [
      [
        'Check urls',
        () =>
          [
            'https://a.test',
            'javascript:alert(1)',
            'data:text/html,x',
            '/local',
          ].map((u) => ({ u, ok: autoCompleteUrlAllowed(u) })),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
