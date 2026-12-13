import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F15',
  'Hydration safety with stable IDs',
  'ARIA ids derive from one per-instance uid, so server and client markup match.',
  [],
  {
    actions: [
      [
        'ARIA ids',
        (f) => ({
          listbox: f.shadowRoot?.querySelector('[role=listbox]')?.id,
          controls: f.shadowRoot
            ?.querySelector('[part=input]')
            ?.getAttribute('aria-controls'),
        }),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
