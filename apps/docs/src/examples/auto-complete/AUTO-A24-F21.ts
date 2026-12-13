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
  'AUTO-A24-F21',
  'Custom paste-sanitizer pipeline hook',
  'A custom step rejects pasted API keys and tidies phone numbers.',
  [],
  {
    actions: [
      [
        'Try pipeline',
        () => ({
          key: autoCompleteSanitizePaste('sk-123', {
            steps: [(t) => (t.startsWith('sk-') ? null : t)],
          }).text,
          phone: autoCompleteSanitizePaste('(415) 555-0100', {
            steps: [(t) => t.replace(/[() -]/g, '')],
          }).text,
        }),
      ],
    ],
    setup: (f) => {
      f.options = countries;
      f.sanitizePaste = {
        steps: [(t) => (t.startsWith('sk-') ? null : t.replace(/[() -]/g, ''))],
      };
    },
  },
);
