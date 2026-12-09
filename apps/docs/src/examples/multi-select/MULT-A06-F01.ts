import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { produce } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A06-F01',
  'Basic Option Groups with Static Headers',
  'Options are shown under group headings that cannot be selected.',
  [
    ['text-field', 'name'],
    ['value-field', 'name'],
    ['group-by', 'kind'],
  ],
  { options: produce },
);
