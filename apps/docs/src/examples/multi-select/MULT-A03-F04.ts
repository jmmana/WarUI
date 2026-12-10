import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F04',
  'Clear-all button',
  'The clearable button removes every chip that is not locked.',
  [['clearable', true]],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada', 'Colombia', 'Germany'];
    },
    actions: [['clear()', (f) => f.clear()]],
  },
);
