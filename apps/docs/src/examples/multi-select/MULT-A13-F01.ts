import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F01',
  'Click to toggle option selection',
  'Clicking an option selects it, clicking it again removes it.',
  [],
  { actions: [['Read value', (f) => ({ value: f.value })]] },
);
