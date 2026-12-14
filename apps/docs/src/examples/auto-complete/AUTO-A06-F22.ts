import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A06-F22',
  'Breadcrumb paths for flattened matches',
  'In flat filter mode each match shows its ancestor path.',
  [
    ['treeFilterMode', 'flat'],
    ['showNodePath', true],
  ],
  {
    setup: (f) => {
      f.textField = 'name';
      f.valueField = 'id';
      f.treeData = [
        {
          id: 'co',
          name: 'Colombia',
          children: [
            { id: 'bog', name: 'Bogota' },
            { id: 'med', name: 'Medellin' },
          ],
        },
        {
          id: 'mx',
          name: 'Mexico',
          children: [{ id: 'cdmx', name: 'Mexico City' }],
        },
      ];
    },
  },
);
