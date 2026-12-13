import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A12-F17',
  'Create a tag with Enter or comma',
  'Typed text becomes a tag with Enter or comma when allow-create is on.',
  [['allow-create', true]],
  { options: [] },
);
