import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A17-F24',
  'Theme builder: interactive token editor',
  'setTokens changes design tokens on one field live; getThemeTokens reads them back.',
  [],
  {
    actions: [
      [
        'Roomy',
        (f) => {
          f.setTokens({ 'war-autocomplete-gap': '16px' });
          return f.getThemeTokens();
        },
      ],
      [
        'Compact',
        (f) => {
          f.setTokens({ 'war-autocomplete-gap': '2px' });
          return f.getThemeTokens();
        },
      ],
    ],
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
    },
  },
);
