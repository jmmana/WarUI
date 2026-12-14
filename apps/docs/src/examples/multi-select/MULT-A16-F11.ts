import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F11',
  'Clear-all button',
  'The select-all button turns into Clear all once every visible option is selected.',
  [
    ['select-all', true],
    ['clear-all-text', 'Clear all'],
  ],
  {},
);
