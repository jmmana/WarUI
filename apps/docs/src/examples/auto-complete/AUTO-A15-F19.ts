import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F19',
  'Server-side error injection',
  'setExternalErrors shows a backend error until the value changes.',
  [],
  {
    actions: [
      [
        'Inject error',
        (f) => {
          f.errorTiming = 'input';
          f.setExternalErrors([
            { key: 'server', message: 'Country not available' },
          ]);
          f.reportValidity();
          return 'injected';
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
