import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F03',
  'Commit keys',
  'Enter and comma both turn the typed text into a value.',
  [
    ['allow-create', true],
    ['placeholder', 'Type text, then Enter or comma'],
  ],
  { options: [] },
);
