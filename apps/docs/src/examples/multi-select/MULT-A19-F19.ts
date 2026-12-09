import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F19',
  'Selection limit reached event',
  'war-limit reports which limit blocked a change (max-selected 2).',
  [['max-selected', '2']],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
  },
);
