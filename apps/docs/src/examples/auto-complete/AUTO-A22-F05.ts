import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { autoCompleteCreateHeadless } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A22-F05',
  'React headless hook',
  'The headless core behind a hook: state, dispatch and prop getters for your own markup.',
  [],
  {
    actions: [
      [
        'Headless state',
        () => {
          const h = autoCompleteCreateHeadless({
            items: [{ value: 1, label: 'Alpha' }],
          });
          h.dispatch({ type: 'open' });
          return h.state;
        },
      ],
    ],
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
    },
  },
);
