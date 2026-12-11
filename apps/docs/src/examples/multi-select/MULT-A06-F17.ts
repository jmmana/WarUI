import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A06-F17',
  'Tree Options with Cascading Selection',
  'Selecting a parent selects every enabled descendant.',
  [],
  {
    setup: (f) => {
      f.options = ['de', 'fr', 'jp'];
      f.treeData = [
        { id: 'eu', children: [{ id: 'de' }, { id: 'fr' }] },
        { id: 'as', children: [{ id: 'jp' }] },
      ];
      f.cascade = true;
    },
    actions: [
      [
        'Select Europe',
        (f) => ({ changed: f.selectNode('eu'), value: f.value }),
      ],
    ],
  },
);
