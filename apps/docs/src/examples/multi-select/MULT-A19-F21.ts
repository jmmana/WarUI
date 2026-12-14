import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F21',
  'Silent programmatic updates',
  'setValueSilently changes the value without a war-change event.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];
    },
    actions: [
      [
        'Silent set',
        (f) => {
          let n = 0;
          f.addEventListener('war-change', () => n++);
          f.setValueSilently(['Apple']);
          return { events: n, value: f.value };
        },
      ],
      [
        'Normal set',
        (f) => {
          let n = 0;
          f.addEventListener('war-change', () => n++);
          f.value = ['Banana'];
          return { events: n };
        },
      ],
    ],
  },
);
