import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A06-F20',
  'Tree-structured suggestions',
  'treeData renders an expandable tree with node-expand and node-collapse events.',
  [],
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
