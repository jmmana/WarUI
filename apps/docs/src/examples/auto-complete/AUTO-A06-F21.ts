import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A06-F21',
  'Tree search with ancestor preservation',
  'Matches stay under their ancestor chain, which is expanded automatically.',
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
