import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A25-F13',
  'Focus management verification overlay',
  'getFocusedPart names the part that holds focus.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.label = 'Fruit';
      f.value = ['Apple', 'Banana'];
    },
    actions: [
      [
        'Focus',
        (f) => {
          f.focus();
          return { part: f.getFocusedPart() ?? null };
        },
      ],
    ],
  },
);
