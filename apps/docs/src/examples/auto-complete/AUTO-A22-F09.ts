import { autoCompleteSignals } from '@warlockcode/warui';
import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F09',
  'Solid adapter with fine-grained signals',
  'autoCompleteSignals maps value, query, active index and open onto one signal each, so only readers of the changed key update.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
    },
    actions: [
      [
        'Read signals',
        (f) => {
          let state: unknown = [];
          const signals = autoCompleteSignals(f, (initial) => {
            let current = initial;
            return [
              () => current,
              (next) => {
                current =
                  typeof next === 'function'
                    ? (next as (p: typeof initial) => typeof initial)(current)
                    : next;
              },
            ];
          });
          state = { value: signals.value(), open: signals.open() };
          signals.dispose();
          return state;
        },
      ],
    ],
  },
);
