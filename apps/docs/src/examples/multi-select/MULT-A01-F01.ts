import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A01-F01',
  'Uncontrolled Mode with defaultValue',
  'The field starts with Germany and Japan selected and keeps its own selection.',
  [],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
  },
);
