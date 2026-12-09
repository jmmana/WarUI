import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F04',
  'Clear Selection Programmatically',
  'clear() empties the selection and reports whether anything changed.',
  [],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    actions: [['clear()', (f) => ({ changed: f.clear(), value: f.value })]],
  },
);
