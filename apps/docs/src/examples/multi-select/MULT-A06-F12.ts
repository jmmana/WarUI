import { warMultiSelectExample } from '../../lib/multi-select-example.js';

const rows = [
  { value: 'de', label: 'Germany', g: 'Europe' },
  { value: 'fr', label: 'France', g: 'Europe' },
  { value: 'jp', label: 'Japan', g: 'Asia' },
];

export default warMultiSelectExample(
  'MULT-A06-F12',
  'Option Ordering Within Groups',
  'optionSort orders options inside each group.',
  [],
  {
    setup: (f) => {
      f.valueField = 'value';
      f.textField = 'label';
      f.groupBy = 'g';
      f.options = rows;
      f.optionSort = (a, b) =>
        String((a as { label: string }).label).localeCompare(
          String((b as { label: string }).label),
        );
      f.selectedFirst = true;
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
