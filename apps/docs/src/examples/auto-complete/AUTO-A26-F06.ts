import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A26-F06',
  'Framework variant source tabs',
  'The same configuration is shown as web component, React, Vue and Angular source.',
  [
    ['multiple', true],
    ['minChars', 0],
  ],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
    },
  },
);
