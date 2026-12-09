import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F17',
  'maxSelected Enforcement Under Concurrency',
  'max-selected is enforced for code as well as for clicks: select() refuses to exceed it.',
  [['max-selected', '2']],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    actions: [
      [
        'select(Brazil)',
        (f) => ({ changed: f.select('Brazil'), value: f.value }),
      ],
    ],
  },
);
