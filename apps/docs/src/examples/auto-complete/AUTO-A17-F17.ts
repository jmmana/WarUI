import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { autoCompleteDefineTheme } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A17-F17',
  'Custom theme registration',
  'autoCompleteDefineTheme registers a theme that can extend another; setTheme applies it.',
  [],
  {
    actions: [
      [
        'Define and apply',
        async (f) => {
          autoCompleteDefineTheme('roomy', {
            tokens: { 'war-autocomplete-gap': '12px' },
          });
          autoCompleteDefineTheme('roomy-tall', {
            extends: 'roomy',
            tokens: { 'war-autocomplete-max-height': '10rem' },
          });
          await f.setTheme('roomy-tall');
          return await f.getThemeTokens();
        },
      ],
    ],
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
    },
  },
);
