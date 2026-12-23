import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F20',
  'Browser State Restoration and Autofill',
  'formStateRestoreCallback restores saved selections from a string or FormData state; restore-state="false" keeps the defaults.',
  [],
  {
    setup: (f) => {},
    actions: [
      [
        'Restore',
        async (f) => {
          f.formStateRestoreCallback('["Japan","Brazil"]');
          return { value: f.value };
        },
      ],
    ],
  },
);
