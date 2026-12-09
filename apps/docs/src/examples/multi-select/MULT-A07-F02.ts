import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A07-F02',
  'Clear All command',
  'The same button clears the selection once everything visible is selected.',
  [
    ['select-all', true],
    ['select-all-text', 'Select every country'],
    ['clear-all-text', 'Clear every country'],
  ],
);
