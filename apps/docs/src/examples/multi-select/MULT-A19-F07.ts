import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F07',
  'Before-change value transformation',
  'A beforeChange guard may return a different value list, such as an implied role.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];
      f.beforeChange = (c) =>
        c.value.includes('Banana') && !c.value.includes('Apple')
          ? [...c.value, 'Apple']
          : true;
    },
    actions: [
      [
        'Select Banana',
        (f) => {
          f.value = ['Banana'];
          return { value: f.value };
        },
      ],
    ],
  },
);
