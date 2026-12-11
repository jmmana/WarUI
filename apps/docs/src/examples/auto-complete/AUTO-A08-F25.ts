import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F25',
  'Programmatic create and tokenize API',
  'createItem, tokenize, getTokens and clearInvalid from buttons.',
  [
    ['multiple', true],
    ['free-solo', true],
  ],
  {
    actions: [
      ['createItem Kiwi', (f) => f.createItem('Kiwi')],
      ['tokenize', (f) => f.tokenize('x,y,z')],
      ['getTokens', (f) => f.getTokens()],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
