import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A06-F17',
  'Scope counts and smart scope suggestions',
  'showScopeCounts shows how many matches each scope has.',
  [['showScopeCounts', true]],
  {
    setup: (f) => {
      f.options = [
        { name: 'Ada Lovelace', scope: 'people' },
        { name: 'Adapter guide', scope: 'docs' },
        { name: 'Grace Hopper', scope: 'people' },
      ];
      f.textField = 'name';
      f.valueField = 'name';
      f.scopes = [
        { id: 'people', label: 'People' },
        { id: 'docs', label: 'Docs' },
      ];
    },
  },
);
