import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteTrustedPolicy } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A24-F09',
  'Trusted Types compatibility',
  'The policy is created lazily on the first html render and only calls the sanitizer.',
  [],
  {
    actions: [
      [
        'Create policy lazily',
        () => {
          const p = autoCompleteTrustedPolicy('war-autocomplete', (h) => h);
          return {
            before: p.created,
            html: String(p.createHtml('<b>x</b>')),
            after: p.created,
          };
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
