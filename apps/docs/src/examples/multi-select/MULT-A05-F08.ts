import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F08',
  'Duplicate Rejection Policy',
  'Typing a value that is already selected does not add it twice.',
  [['allow-create', true]],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
  },
);
