import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F21',
  'Controlled vs uncontrolled mode',
  'value controls the field; defaultValue only seeds it.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Fruit ${i + 1}`);
      f.defaultValue = ['Fruit 1'];
    },
    actions: [
      [
        'Reset to default',
        (f) => {
          f.resetToDefault();
          return { value: f.value };
        },
      ],
    ],
  },
);
