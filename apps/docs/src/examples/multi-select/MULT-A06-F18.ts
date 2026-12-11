import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A06-F18',
  'Independent (Non-Cascading) Tree Selection',
  'With cascade off each node is selected on its own.',
  [],
  {
    setup: (f) => {
      f.options = ['de', 'fr', 'jp'];
      f.treeData = [
        { id: 'eu', children: [{ id: 'de' }, { id: 'fr' }] },
        { id: 'as', children: [{ id: 'jp' }] },
      ];
      f.cascade = false;
    },
    actions: [
      ['Select de', (f) => ({ changed: f.selectNode('de'), value: f.value })],
    ],
  },
);
