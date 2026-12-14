import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F17',
  'Tree-shakable ESM with subpath exports',
  'Import from the @warlockcode/warui/autocomplete entry to ship the field without the rest of the library.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta'];
    },
    actions: [
      [
        'Import line',
        () =>
          "import { WarAutocomplete } from '@warlockcode/warui/autocomplete';",
      ],
    ],
  },
);
