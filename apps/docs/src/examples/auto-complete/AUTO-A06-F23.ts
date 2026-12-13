import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A06-F23',
  'Selectable levels in hierarchy',
  'selectableNodeKind leaves lets only cities be chosen; choosing a country expands it.',
  [['selectableNodeKind', 'leaves']],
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
