import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F10',
  'Custom Synchronous Validators',
  'The validators property takes functions that return an issue; every issue is collected in order.',
  [],
  {
    setup: (f) => {
      f.validators = [
        (v) =>
          v.includes('Japan') && v.includes('Brazil')
            ? { key: 'combo', message: 'Japan and Brazil cannot be combined.' }
            : null,
      ];
      f.markAsTouched();
    },
    actions: [
      [
        'Select both',
        async (f) => {
          f.value = ['Japan', 'Brazil'];
          await f.updateComplete;
          return { errors: f.errors };
        },
      ],
    ],
  },
);
