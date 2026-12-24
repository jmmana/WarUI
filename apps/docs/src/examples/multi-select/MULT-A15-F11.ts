import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F11',
  'Async Validators with Pending State',
  'asyncValidators run once the other rules pass, after async-debounce. The field is busy and blocks the submit while it checks, without looking invalid, and war-validationstart and war-validationend announce it.',
  [['async-debounce', '150']],
  {
    setup: (f) => {
      f.asyncValidators = [
        async (v, _c, signal) => {
          await new Promise((r) => setTimeout(r, 200));
          return signal.aborted
            ? null
            : v.includes('Brazil')
              ? { key: 'taken', message: 'Brazil is taken.' }
              : null;
        },
      ];
    },
    actions: [
      [
        'Select Brazil',
        async (f) => {
          f.value = ['Brazil'];
          await new Promise((r) => setTimeout(r, 400));
          return { errors: f.errors };
        },
      ],
    ],
  },
);
