import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { defineWarAutocomplete } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A22-F23',
  'Multiple versions and scoped registries',
  'defineWarAutocomplete registers an isolated copy under another prefix or registry.',
  [],
  {
    actions: [
      ['Register v2 copy', () => defineWarAutocomplete({ prefix: 'v2' })],
    ],
    setup: (f) => {
      f.options = ['Alpha', 'Beta'];
    },
  },
);
