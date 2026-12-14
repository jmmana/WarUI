import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A07-F04',
  'Selection count summary',
  'The count display mode with select-all gives a one-line summary of the selection.',
  [
    ['select-all', true],
    ['display-mode', 'count'],
  ],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
    },
  },
);
