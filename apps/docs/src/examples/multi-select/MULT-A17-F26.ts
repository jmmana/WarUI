import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F26',
  'RTL-Ready Styling with Logical Properties',
  'The field uses logical properties, so dir rtl mirrors it.',
  [],
  {
    setup: (f) => {
      f.dir = 'rtl';
      f.value = ['Austria', 'Brazil'];
      f.clearable = true;
    },
  },
);
