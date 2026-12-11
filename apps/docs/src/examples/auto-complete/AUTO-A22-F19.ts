import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F19',
  'CDN builds: ESM and IIFE with SRI',
  'The CDN entry auto-defines war-autocomplete; this page already loaded it as an ES module.',
  [],
  {
    actions: [
      [
        'Defined?',
        () => ({
          defined: customElements.get('war-autocomplete') !== undefined,
        }),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
