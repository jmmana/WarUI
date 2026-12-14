import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F24',
  'Group headers that continue across page boundaries',
  'A group stays under one header as pages load; groupTotals shows loaded of total.',
  [
    ['groupBy', 'kind'],
    ['showGroupCount', true],
  ],
  {
    setup: (f) => {
      f.textField = 'name';
      f.valueField = 'name';
      f.options = Array.from({ length: 6 }, (_, i) => ({
        name: `Item ${i + 1}`,
        kind: i < 4 ? 'Fruit' : 'Vegetable',
      }));
      f.groupTotals = { Fruit: 120, Vegetable: 80 };
    },
  },
);
