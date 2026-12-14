import { warMultiSelectExample } from '../../lib/multi-select-example.js';

const rows = [
  { value: 'de', label: 'Germany', g: 'Europe' },
  { value: 'fr', label: 'France', g: 'Europe' },
  { value: 'jp', label: 'Japan', g: 'Asia' },
];

export default warMultiSelectExample(
  'MULT-A06-F06',
  'Group-Level Disabled State',
  'A disabled group cannot be toggled or bulk-selected.',
  [],
  {
    setup: (f) => {
      f.valueField = 'value';
      f.textField = 'label';
      f.groupBy = 'g';
      f.options = rows;
      f.groups = [{ id: 'Asia', disabled: true }, { id: 'Europe' }];
    },
    actions: [['Select Asia', (f) => ({ changed: f.selectGroup('Asia') })]],
  },
);
