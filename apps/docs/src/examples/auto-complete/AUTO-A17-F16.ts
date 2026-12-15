import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A17-F16',
  'Runtime Theme Switching API',
  'setTokens and setTheme change this field only and fire war-theme-change.',
  [],
  {
    actions: [
      [
        'Bigger match weight',
        async (f) => await f.setTokens({ 'war-ac-match-weight': '800' }),
      ],
      ['Dark theme', async (f) => await f.setTheme('dark')],
      ['Tokens', async (f) => await f.getThemeTokens()],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
