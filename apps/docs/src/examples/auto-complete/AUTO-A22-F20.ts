import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F20',
  'Theming across Shadow DOM and adapters',
  'setTokens and ::part names are the one styling surface for every adapter.',
  [],
  {
    actions: [
      [
        'Set tokens',
        async (f) => {
          await f.setTokens({ 'war-ac-match-weight': '800' });
          return await f.getThemeTokens();
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
