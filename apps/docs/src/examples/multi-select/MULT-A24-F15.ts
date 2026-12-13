import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F15',
  'Idempotent selection under rapid pointer input',
  'acceptAction lets only the first of a burst of identical actions through.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [
      [
        '10 rapid clicks',
        (f) => {
          let n = 0;
          for (let i = 0; i < 10; i++) if (f.acceptAction('click:Apple')) n++;
          return { accepted: n };
        },
      ],
    ],
  },
);
