import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A06-F19',
  'Hierarchical Value Output Strategy',
  'treeStrategy chooses leaves, top ancestors or every checked node.',
  [],
  {
    setup: (f) => {
      f.options = ['de', 'fr', 'jp'];
      f.treeData = [
        { id: 'eu', children: [{ id: 'de' }, { id: 'fr' }] },
        { id: 'as', children: [{ id: 'jp' }] },
      ];
      f.treeStrategy = 'top';
      f.selectNode('eu');
    },
    actions: [['Tree value', (f) => ({ out: f.treeValue() })]],
  },
);
