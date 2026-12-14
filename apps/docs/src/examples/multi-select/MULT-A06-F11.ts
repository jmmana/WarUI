import { warMultiSelectExample } from '../../lib/multi-select-example.js';

const rows = [
  { value: 'de', label: 'Germany', g: 'Europe' },
  { value: 'fr', label: 'France', g: 'Europe' },
  { value: 'jp', label: 'Japan', g: 'Asia' },
];

export default warMultiSelectExample(
  'MULT-A06-F11',
  'Group Ordering',
  'groupOrder sorts groups alphabetically or by an explicit list.',
  [],
  {
    setup: (f) => {
      f.valueField = 'value';
      f.textField = 'label';
      f.groupBy = 'g';
      f.options = rows;
      f.groupOrder = ['Asia', 'Europe'];
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
