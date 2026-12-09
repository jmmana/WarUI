import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A02-F25',
  'Large static datasets with memoized derivation',
  '100,000 static options: only the visible rows are rendered.',
  [['virtual-scroll', true]],
  { options: bigList },
);
