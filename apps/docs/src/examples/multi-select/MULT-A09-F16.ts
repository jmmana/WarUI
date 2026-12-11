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
  'MULT-A09-F16',
  'Selected-first ordering',
  'selectedFirst moves selected options to the top when the panel opens.',
  [],
  {
    setup: (f) => {
      f.valueField = 'value';
      f.textField = 'label';
      f.disabledField = 'off';
      f.options = rows;
      f.selectedFirst = true;
      f.value = ['cy'];
      f.show();
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
