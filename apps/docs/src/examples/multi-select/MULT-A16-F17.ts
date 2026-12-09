import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F17',
  'Selection Counter and Max-Reached State',
  'Count mode with max-selected shows the counter and war-limit fires at the limit.',
  [
    ['display-mode', 'count'],
    ['max-selected', '3'],
    ['count-text', '{n} of 3 selected'],
  ],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
    },
  },
);
