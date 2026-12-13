import { warMultiSelectExample } from '../../lib/multi-select-example.js';

const rows = [
  { value: 'de', label: 'Germany', g: 'Europe' },
  { value: 'fr', label: 'France', g: 'Europe' },
  { value: 'jp', label: 'Japan', g: 'Asia' },
];

export default warMultiSelectExample(
  'MULT-A06-F05',
  'Tri-State Group Checkboxes',
  'groupState reports all, some or none for a group.',
  [],
  {
    setup: (f) => {
      f.valueField = 'value';
      f.textField = 'label';
      f.groupBy = 'g';
      f.options = rows;
      f.select('de');
    },
    actions: [['Group state', (f) => ({ state: f.groupState('Europe') })]],
  },
);
