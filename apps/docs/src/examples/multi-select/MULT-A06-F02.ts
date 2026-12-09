import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A06-F02',
  'Group By Accessor Function',
  'group-by can be a function; options here are grouped by their first letter.',
  [],
  {
    setup: (f) => {
      f.groupBy = (item) => String(item)[0];
    },
  },
);
