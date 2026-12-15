import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F24',
  'Theming tokens for variants and adornments',
  'setTokens sets design tokens on one field; here the gap and the maximum list height.',
  [],
  {
    setup: async (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
      await f.setTokens({
        'war-autocomplete-gap': '12px',
        'war-autocomplete-max-height': '10rem',
      });
    },
  },
);
