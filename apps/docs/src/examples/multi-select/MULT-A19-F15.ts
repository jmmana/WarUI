import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F15',
  'Select-all and deselect-all events',
  'The bulk button emits one war-change with all added or removed values.',
  [['select-all', true]],
  {},
);
