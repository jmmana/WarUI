import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { autoCompleteCreateHeadless } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A22-F01',
  'Headless framework-agnostic core controller',
  'The element is a thin shell over the headless core (autoCompleteCreateHeadless); the action drives the core without any DOM.',
  [],
  {
    actions: [
      [
        'Run the core',
        () => {
          const h = autoCompleteCreateHeadless({
            items: [{ value: 1, label: 'One' }],
          });
          h.dispatch({ type: 'open' });
          h.select(0);
          return h.state;
        },
      ],
    ],
    setup: (f) => {},
  },
);
