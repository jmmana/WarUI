import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import {
  autoCompleteDiagnose,
  autoCompleteReportWarnings,
} from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A26-F09',
  'Development-mode misconfiguration warnings',
  'Risky configurations are reported in development and stay silent in production.',
  [],
  {
    actions: [
      ['Diagnose empty config', () => autoCompleteDiagnose({})],
      [
        'Production is silent',
        () =>
          autoCompleteReportWarnings(autoCompleteDiagnose({}), {
            production: true,
          }),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
