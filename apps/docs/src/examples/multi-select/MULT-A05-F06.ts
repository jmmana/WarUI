import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F06',
  'Whitespace trimming',
  'Leading and trailing spaces are removed before a value is created.',
  [
    ['allow-create', true],
    ['placeholder', 'Type "  spaced  " and press Enter'],
  ],
  { options: [], actions: [['Read value', (f) => ({ value: f.value })]] },
);
