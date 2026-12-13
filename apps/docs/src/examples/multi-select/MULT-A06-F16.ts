import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A06-F16',
  'Multi-Level Nested Groups',
  'treeRows lists nested groups with their depth and indent; maxDepth cuts deeper levels.',
  [],
  {
    setup: (f) => {
      f.treeData = [
        {
          id: 'world',
          children: [
            { id: 'eu', children: [{ id: 'de', children: [{ id: 'by' }] }] },
            { id: 'as' },
          ],
        },
      ];
      f.indentSize = 12;
      f.maxDepth = 2;
    },
    actions: [
      ['Rows', (f) => f.treeRows().map((r) => `${r.indent}px ${String(r.id)}`)],
    ],
  },
);
