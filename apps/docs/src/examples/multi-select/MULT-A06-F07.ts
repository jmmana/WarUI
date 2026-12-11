import { warMultiSelectExample } from '../../lib/multi-select-example.js';

const rows = [
  { value: 'de', label: 'Germany', g: 'Europe' },
  { value: 'fr', label: 'France', g: 'Europe' },
  { value: 'jp', label: 'Japan', g: 'Asia' },
];

export default warMultiSelectExample(
  'MULT-A06-F07',
  'Group Toggle with Partially Disabled Children',
  'Group selection skips disabled children and keeps their state.',
  [],
  {
    setup: (f) => {
      f.valueField = 'value';
      f.textField = 'label';
      f.groupBy = 'g';
      f.options = rows;
      f.disabledField = 'off';
      f.options = [
        ...rows.slice(0, 1),
        { value: 'xx', label: 'Locked', g: 'Europe', off: true },
      ];
    },
    actions: [
      [
        'Select Europe',
        (f) => ({ changed: f.selectGroup('Europe'), value: f.value }),
      ],
    ],
  },
);
