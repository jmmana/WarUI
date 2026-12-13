import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F22',
  'Per-group select-all in grouped lists',
  'Group headers carry a tri-state checkbox that selects every listed item of the group.',
  [
    ['multiple', true],
    ['groupBy', 'kind'],
    ['groupSelectAll', true],
  ],
  {
    setup: (f) => {
      f.textField = 'name';
      f.valueField = 'name';
      f.options = [
        { name: 'France', kind: 'Europe' },
        { name: 'Spain', kind: 'Europe' },
        { name: 'Peru', kind: 'America' },
      ];
    },
  },
);
