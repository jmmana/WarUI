import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A24-F10',
  'Verifiable zero-telemetry guarantee',
  'The element makes no requests of its own; watch the network panel while you type.',
  [],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
