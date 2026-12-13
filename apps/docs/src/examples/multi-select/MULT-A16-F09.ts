import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F09',
  'Helper text',
  'Helper text sits below the field and is replaced by the error.',
  [
    ['helper-text', 'Choose at least one fruit'],
    ['required', True],
    ['validate-on', 'change'],
  ],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [
      [
        'Select then clear',
        async (f) => {
          f.value = ['Apple'];
          f.value = [];
          await f.updateComplete;
          return { state: f.uiState };
        },
      ],
    ],
  },
);
