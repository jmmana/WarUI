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
        (f) => f.setTokens({ 'war-ac-match-weight': '800' }),
      ],
      ['Dark theme', (f) => f.setTheme('dark')],
      ['Tokens', (f) => f.getThemeTokens()],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
