import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A12-F24',
  'IME composition safety',
  'Keys pressed while an IME composition is in progress do not select, create or delete.',
  [['allow-create', true]],
  { options: [] },
);
