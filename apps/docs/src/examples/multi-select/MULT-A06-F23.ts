import { warMultiSelectExample } from '../../lib/multi-select-example.js';

const rows = [
  { value: 'de', label: 'Germany', g: 'Europe' },
  { value: 'fr', label: 'France', g: 'Europe' },
  { value: 'jp', label: 'Japan', g: 'Asia' },
];

export default warMultiSelectExample(
  'MULT-A06-F23',
  'Group-Level Selection Limits',
  'groupLimits caps how many options of a group may be selected.',
  [],
  {
    setup: (f) => {
      f.valueField = 'value';
      f.textField = 'label';
      f.groupBy = 'g';
      f.options = rows;
      f.groupLimits = { Europe: 1 };
    },
    actions: [
      [
        'Select both',
        (f) => ({ first: f.select('de'), second: f.select('fr') }),
      ],
    ],
  },
);
