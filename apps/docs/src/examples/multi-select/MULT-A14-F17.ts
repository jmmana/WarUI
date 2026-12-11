import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A14-F17',
  'Async loading and error states for screen readers',
  'While remote options load, the listbox has aria-busy and the live region says Loading, then the result count or the error.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana'];
      f.show();
    },
    actions: [
      [
        'Read busy state',
        (f) => ({
          busy:
            f.shadowRoot
              ?.querySelector('[role=listbox]')
              ?.getAttribute('aria-busy') ?? null,
        }),
      ],
    ],
  },
);
