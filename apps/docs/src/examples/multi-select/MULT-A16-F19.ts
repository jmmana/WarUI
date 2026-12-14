import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F19',
  'State combination and precedence matrix',
  'uiState resolves disabled, readonly, loading, invalid, focused and filled in that order.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.value = ['Apple'];
    },
    actions: [
      [
        'Readonly',
        async (f) => {
          f.readonly = true;
          await f.updateComplete;
          return { state: f.uiState };
        },
      ],
      [
        'Disabled',
        async (f) => {
          f.disabled = true;
          await f.updateComplete;
          return { state: f.uiState };
        },
      ],
      [
        'Reset',
        async (f) => {
          f.disabled = false;
          f.readonly = false;
          await f.updateComplete;
          return { state: f.uiState };
        },
      ],
    ],
  },
);
