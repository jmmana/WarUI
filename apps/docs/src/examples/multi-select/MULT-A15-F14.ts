import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F14',
  'Server-Side Error Injection',
  'setErrors applies backend errors; they clear when the value changes, and clearErrors removes them manually.',
  [],
  {
    setup: (f) => {
      f.value = ['Japan', 'Berlin'];
    },
    actions: [
      [
        'Apply server error',
        async (f) => {
          f.setErrors({ office: 'Berlin is no longer available.' });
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
