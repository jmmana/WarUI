import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A11-F13',
  'Fast client-side filtering of 100k+ options',
  'Typing filters 100,000 options without freezing the page.',
  [['virtual-scroll', true]],
  { options: bigList },
);
