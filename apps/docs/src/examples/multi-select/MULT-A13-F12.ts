import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F12',
  'Tag reordering via mouse drag and drop',
  'With reorderable tags, a drag moves a tag; moveValue is the same operation by API.',
  [['reorderable', '']],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Bravo', 'Charlie'];
      f.value = ['Alpha', 'Bravo', 'Charlie'];
    },
    actions: [
      [
        'Move first to last',
        (f) => ({ ok: f.moveValue(0, 2), value: f.value }),
      ],
    ],
  },
);
