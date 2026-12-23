import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F14',
  'Server-Side Error Injection',
  'setErrors applies backend errors; an error named after a value marks its chip. server-error-clear-on chooses when they go: change, submit or manual.',
  [],
  {
    setup: (f) => {
      f.value = ['Japan', 'Berlin'];
    },
    actions: [
      [
        'Apply server error',
        async (f) => {
          f.setErrors({ Berlin: 'Berlin is no longer available.' });
          await f.updateComplete;
          return { message: f.validationMessage };
        },
      ],
      [
        'Clear',
        async (f) => {
          f.clearErrors();
          return { errors: f.errors };
        },
      ],
    ],
  },
);
