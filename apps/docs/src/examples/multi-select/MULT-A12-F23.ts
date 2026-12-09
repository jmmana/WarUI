import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A12-F23',
  'Keyboard navigation in virtualized large lists',
  'The arrow keys and Enter work through a list of 100,000 options.',
  [['virtual-scroll', true]],
  { options: bigList },
);
