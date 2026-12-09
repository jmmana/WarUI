import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { produce } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A07-F10',
  'Group-level select all',
  'selectGroup selects every option of one group, here the herbs.',
  [
    ['text-field', 'name'],
    ['value-field', 'name'],
    ['group-by', 'kind'],
  ],
  {
    options: produce,
    actions: [['selectGroup(Herb)', (f) => f.selectGroup('Herb')]],
  },
);
