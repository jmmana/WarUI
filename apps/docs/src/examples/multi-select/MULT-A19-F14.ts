import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F14',
  'Clear-all event',
  'war-clear fires when the clear button is used.',
  [['clearable', true]],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
    },
  },
);
