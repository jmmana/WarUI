import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A08-F04',
  'Close on select versus stay open after selection',
  'close-on-select closes the list after every choice; without it the list stays open.',
  [['close-on-select', true]],
);
