import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { autoCompleteAssertContract } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A22-F25',
  'Adapter conformance test kit',
  'autoCompleteAssertContract lists ARIA contract violations an adapter must not have.',
  [['label', 'Letter']],
  {
    actions: [
      ['Check contract', (f) => autoCompleteAssertContract(f.shadowRoot!)],
    ],
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
    },
  },
);
