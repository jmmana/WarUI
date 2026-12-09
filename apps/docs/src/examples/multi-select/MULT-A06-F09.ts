import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { produce } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A06-F09',
  'Controlled Collapse State and Defaults',
  'collapseGroups() and expandGroups() fold every group from code.',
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
    actions: [
      ['collapseGroups()', (f) => f.collapseGroups()],
      ['expandGroups()', (f) => f.expandGroups()],
    ],
  },
);
