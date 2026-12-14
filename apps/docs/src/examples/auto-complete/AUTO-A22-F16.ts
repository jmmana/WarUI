import { autoCompleteHydrateOn } from '@warlockcode/warui';
import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F16',
  'Lazy and interaction-triggered hydration',
  'autoCompleteHydrateOn loads interactive code once, on focus, when visible or when idle.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta'];
    },
    actions: [
      [
        'Hydrate on focus',
        async (f) => {
          let loaded = 0;
          const h = autoCompleteHydrateOn(
            f,
            async () => void loaded++,
            'focus',
          );
          f.dispatchEvent(new Event('focusin'));
          await h.ready;
          return { loaded };
        },
      ],
    ],
  },
);
