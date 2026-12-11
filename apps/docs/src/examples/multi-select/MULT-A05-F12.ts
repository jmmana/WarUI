import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F12',
  'Create Row Template and Placement',
  'The Create row label, position and exact-match hiding are configurable.',
  [],
  {
    setup: (f) => {
      f.allowCreate = true;
      f.createRowTemplate = 'Add "{text}"';
      f.createRowPosition = 'first';
      f.setFilter('Mars');
      f.show();
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
