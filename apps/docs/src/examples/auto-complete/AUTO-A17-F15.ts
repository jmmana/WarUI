import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A17-F15',
  'Scoped and nested theming',
  'setTokens and setTheme apply to one field, so two fields on a page can use different themes.',
  [],
  {
    setup: async (f) => {
      f.options = ['Alpha', 'Beta'];
      await f.setTokens({ 'war-autocomplete-gap': '14px' });
    },
  },
);
