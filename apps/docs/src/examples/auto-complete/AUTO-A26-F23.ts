import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import {
  autoCompleteDiagnose,
  autoCompleteReportWarnings,
} from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A26-F23',
  'Development vs production build behaviour',
  'The same warnings log in development and are skipped in production.',
  [],
  {
    actions: [
      [
        'Dev vs prod',
        () => {
          const w = autoCompleteDiagnose({});
          return {
            development: autoCompleteReportWarnings(w, {
              log: () => undefined,
            }),
            production: autoCompleteReportWarnings(w, { production: true }),
          };
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
