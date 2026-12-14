import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F19',
  'Comma-text display mode',
  'display-mode text shows the selection as comma separated text.',
  [['display-mode', 'text']],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
    },
  },
);
