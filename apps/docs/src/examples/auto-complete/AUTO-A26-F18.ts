import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteDebugSnapshot } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A26-F18',
  'Debug snapshot export for bug reports',
  'A snapshot with configuration, state and warnings; the query is redacted.',
  [],
  {
    actions: [
      [
        'Export snapshot',
        (f) =>
          autoCompleteDebugSnapshot(
            { label: 'Country', options: f.options as unknown[] },
            { query: f.inputValue, open: true },
          ),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
