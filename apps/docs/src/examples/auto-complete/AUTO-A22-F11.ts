import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F11',
  'Event and binding name mapping table',
  'Core event names and their adapter bindings.',
  [],
  {
    actions: [
      [
        'Mapping',
        () => ({
          core: 'war-change',
          react: 'onChange',
          angular: '(valueChange)',
          vue: '@update:modelValue',
          element: 'war-change',
        }),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
