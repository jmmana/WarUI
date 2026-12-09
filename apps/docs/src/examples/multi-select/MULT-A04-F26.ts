import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A04-F26',
  'High-performance filtering of large datasets',
  'Filtering 100,000 options stays fast because only the visible rows are rendered.',
  [['virtual-scroll', true]],
  { options: bigList },
);
