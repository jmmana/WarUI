import { warMultiSelectExample } from '../../lib/multi-select-example.js';

const rows = [
  {
    value: 'ada',
    label: 'Ada Lovelace',
    icon: 'A',
    count: '3',
    note: 'Retired',
    off: true,
  },
  {
    value: 'bob',
    label: 'Bob Stone',
    icon: 'B',
    count: '',
    note: '',
    off: false,
  },
  {
    value: 'cy',
    label: 'Cy Young',
    icon: 'C',
    count: '12',
    note: '',
    off: false,
  },
];

export default warMultiSelectExample(
  'MULT-A09-F18',
  'Sorting the selected list',
  'selectedSort orders chips and the value array.',
  [],
  {
    setup: (f) => {
      f.valueField = 'value';
      f.textField = 'label';
      f.disabledField = 'off';
      f.options = rows;
      f.selectedSort = 'alpha';
      f.value = ['cy', 'bob'];
      f.show();
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
