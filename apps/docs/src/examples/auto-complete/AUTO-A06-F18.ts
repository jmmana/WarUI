import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A06-F18',
  'Prefix-token scoping',
  'Typing @ narrows to people and the prefix is stripped from the query.',
  [],
  {
    setup: (f) => {
      f.options = [
        { name: 'Ada Lovelace', scope: 'people' },
        { name: 'Adapter guide', scope: 'docs' },
        { name: 'Grace Hopper', scope: 'people' },
      ];
      f.textField = 'name';
      f.valueField = 'name';
      f.scopePrefixes = { '@': 'people', 'in:': 'docs' };
    },
  },
);
