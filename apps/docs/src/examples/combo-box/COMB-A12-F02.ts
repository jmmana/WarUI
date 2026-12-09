import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A12-F02',
  'Controlled vs Uncontrolled State',
  'default-value leaves the field in charge; setting value takes over from code.',
  [['default-value', 'Japan']],
  {
    actions: [
      [
        'Control: Canada',
        (box) => {
          box.value = 'Canada';
          return box.value;
        },
      ],
      ['Read value', (box) => box.value],
    ],
  },
);
