import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F23',
  'Schema validator adapter (Standard Schema)',
  'schema accepts any Standard Schema; its first issue becomes the field error.',
  [['required', true]],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
      f.schema = {
        '~standard': {
          validate: (v: unknown) =>
            v === 'Lima'
              ? {}
              : { issues: [{ message: 'Only Lima is allowed' }] },
        },
      };
    },
  },
);
