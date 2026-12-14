import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A06-F21',
  'Cascading Column Panel',
  'panelLayout columns shows one column per open level; columns(path) lists them.',
  [],
  {
    setup: (f) => {
      f.panelLayout = 'columns';
      f.columnWidth = 180;
      f.expandTrigger = 'hover';
      f.treeData = [
        { id: 'eu', children: [{ id: 'de' }, { id: 'fr' }] },
        { id: 'as', children: [{ id: 'jp' }] },
      ];
    },
    actions: [
      [
        'Open Europe',
        (f) => f.columns(['eu']).map((c) => c.map((n) => String(n.id))),
      ],
    ],
  },
);
