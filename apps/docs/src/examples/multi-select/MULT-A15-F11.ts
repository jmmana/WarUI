import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F11',
  'Async Validators with Pending State',
  'asyncValidators run after each change; the newest run aborts the older one and data-pending marks the wait.',
  [],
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
