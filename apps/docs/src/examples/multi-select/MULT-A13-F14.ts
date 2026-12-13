import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F14',
  'Reorder constraints: pinned tags and drop validation',
  'Pinned tags cannot move or be displaced, and canReorder can reject any other drop.',
  [['reorderable', '']],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Bravo', 'Charlie', 'Delta'];
      f.value = ['Alpha', 'Bravo', 'Charlie', 'Delta'];
      f.pinnedValues = ['Alpha'];
      f.canReorder = (_from, to) => to !== 3;
    },
    actions: [
      [
        'Move Bravo before Alpha',
        (f) => ({ ok: f.moveValue(1, 0), value: f.value }),
      ],
      [
        'Move Bravo to the end (validator)',
        (f) => ({ ok: f.moveValue(1, 3), value: f.value }),
      ],
      [
        'Move Bravo after Charlie',
        (f) => ({ ok: f.moveValue(1, 2), value: f.value }),
      ],
    ],
  },
);
