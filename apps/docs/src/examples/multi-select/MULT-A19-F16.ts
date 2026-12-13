import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F16',
  'Component-level focus and blur',
  'war-focus fires once when focus enters the field and war-blur when it leaves.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];
    },
    actions: [
      [
        'Focus',
        (f) => {
          f.focus();
          return { focused: f.hasAttribute('data-focused') };
        },
      ],
    ],
  },
);
