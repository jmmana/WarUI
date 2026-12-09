import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A04-F17',
  'Selected items while filtering',
  'hide-selected removes chosen options from the list so only new ones are offered.',
  [['hide-selected', true]],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
  },
);
