import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import {
  autoCompleteLocaleCoverage,
  autoCompletePseudoLocale,
} from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A26-F25',
  'Localization coverage check with pseudo-locale',
  'Pseudo-localized strings expose untranslated text; coverage lists missing keys.',
  [],
  {
    actions: [
      ['Pseudo-locale', () => autoCompletePseudoLocale('No results')],
      [
        'Coverage',
        () =>
          autoCompleteLocaleCoverage(
            { empty: 'No results', loading: 'Loading' },
            { empty: 'Sin resultados' },
          ),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
