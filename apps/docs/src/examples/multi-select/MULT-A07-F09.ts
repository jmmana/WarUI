import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A07-F09',
  'Select all under a maximum selection limit',
  'Select all stops at max-selected (4 here) and reports the limit.',
  [
    ['select-all', true],
    ['max-selected', '4'],
  ],
);
