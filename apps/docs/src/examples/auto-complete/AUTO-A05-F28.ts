import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A05-F28',
  'Styling Hooks: Parts, Classes and Design Tokens',
  'The popup height is a CSS custom property: --war-autocomplete-max-height is set to 8rem.',
  [],
  {
    setup: (f) => {
      f.style.setProperty('--war-autocomplete-max-height', '8rem');
    },
  },
);
