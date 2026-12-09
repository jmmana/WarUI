import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F15',
  'Select-all and deselect-all events',
  'The select-all button fires one war-change with every added or removed value.',
  [['select-all', true]],
);
