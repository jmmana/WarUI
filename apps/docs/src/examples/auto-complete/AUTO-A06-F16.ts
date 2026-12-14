import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A06-F16',
  'Category-scoped search with scope chips',
  'scopes adds chips that narrow the list by scopeField.',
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
      f.scopes = [
        { id: 'people', label: 'People' },
        { id: 'docs', label: 'Docs' },
      ];
    },
  },
);
