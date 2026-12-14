import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { autoCompleteCreateHeadless } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A17-F23',
  'Headless mode',
  'autoCompleteCreateHeadless gives state and prop getters so you render the markup yourself.',
  [],
  {
    actions: [
      [
        'Run headless',
        () => {
          const h = autoCompleteCreateHeadless({
            items: [
              { value: 1, label: 'Alpha' },
              { value: 2, label: 'Beta' },
            ],
          });
          h.dispatch({ type: 'input', text: 'al' });
          h.dispatch({ type: 'highlight', index: 0 });
          return h.state;
        },
      ],
    ],
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
    },
  },
);
