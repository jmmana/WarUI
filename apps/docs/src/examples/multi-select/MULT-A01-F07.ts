import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A01-F07',
  'Empty Value Semantics (empty array vs null)',
  'With nothing selected the value is an empty array, never null.',
  [],
  {
    actions: [
      ['Read value', (f) => ({ value: f.value })],
      [
        'Clear',
        (f) => {
          f.clear();
          return { value: f.value };
        },
      ],
    ],
  },
);
