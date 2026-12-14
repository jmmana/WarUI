import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteDiagnose } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A26-F12',
  'Async data source diagnostics',
  'Async sources without debounce or with minChars 0 are flagged.',
  [],
  {
    actions: [
      [
        'Async without debounce',
        () =>
          autoCompleteDiagnose({
            label: 'City',
            dataSource: () => [],
            debounce: 0,
            minChars: 0,
          }),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
