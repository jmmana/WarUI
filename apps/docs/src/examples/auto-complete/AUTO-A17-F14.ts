import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A17-F14',
  'CSS cascade layers for easy overrides',
  'The built-in styles sit in @layer war.base, war.theme and war.components, so unlayered CSS wins without !important.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta'];
    },
    actions: [
      ['Layer names', () => ['war.base', 'war.theme', 'war.components']],
    ],
  },
);
