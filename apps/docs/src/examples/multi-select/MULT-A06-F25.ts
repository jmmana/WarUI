import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { produce } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A06-F25',
  'Group Selection Events and Programmatic API',
  'toggleGroup(key) folds a group from code.',
  [
    ['text-field', 'name'],
    ['value-field', 'name'],
    ['group-by', 'kind'],
    ['collapsible-groups', true],
  ],
  {
    options: produce,
    setup: (f) => {
      f.show();
    },
    actions: [['collapseGroups()', (f) => f.collapseGroups()]],
  },
);
