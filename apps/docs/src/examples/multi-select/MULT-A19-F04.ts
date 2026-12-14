import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F04',
  'Change source attribution',
  'war-change carries a reason such as select, remove, backspace or api.',
  [],
  {
    actions: [
      ['Select Japan', (f) => f.select('Japan')],
      ['Clear', (f) => f.clear()],
    ],
  },
);
