import { autoCompleteSvelteAction } from '@warlockcode/warui';
import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F08',
  'Svelte adapter with bindable props',
  'autoCompleteSvelteAction is a use: action that applies props and forwards value and query to bindable variables.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
      autoCompleteSvelteAction(f, {
        props: { placeholder: 'Bound through an action' },
      });
    },
  },
);
