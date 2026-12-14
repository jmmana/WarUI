import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F13',
  'Runtime disabled and readonly setters',
  'Setting disabled or readonly at runtime locks the field at once.',
  [],
  {
    setup: (f) => {
      f.value = ['Japan'];
    },
    actions: [
      [
        'Toggle disabled',
        (f) => {
          f.disabled = !f.disabled;
          return { disabled: f.disabled };
        },
      ],
      [
        'Toggle readonly',
        (f) => {
          f.readonly = !f.readonly;
          return { readonly: f.readonly };
        },
      ],
    ],
  },
);
