import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteTranslateConfig } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A26-F20',
  'Migration guide: config translator from other libraries',
  'jQuery UI, Select2 and MUI options mapped to WarAutocomplete.',
  [],
  {
    actions: [
      [
        'jQuery UI',
        () =>
          autoCompleteTranslateConfig('jqueryui', {
            minLength: 2,
            delay: 300,
            appendTo: 'body',
          }),
      ],
      [
        'Select2',
        () =>
          autoCompleteTranslateConfig('select2', {
            minimumInputLength: 1,
            tags: true,
          }),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
