import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { people } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A12-F06',
  'Skipping disabled options and group headers',
  'Arrow keys skip disabled options (Hedy Lamarr).',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
    ['disabled-field', 'locked'],
  ],
  { options: people },
);
