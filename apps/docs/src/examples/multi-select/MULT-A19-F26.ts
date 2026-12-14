import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F26',
  'Re-entrant handler safety',
  'A handler that sets the value inside change stops at max-reentrant-depth with war-reentrancy-error.',
  [['max-reentrant-depth', '3']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];
    },
    actions: [
      [
        'Loop',
        (f) => {
          let depth = 0;
          let error = false;
          f.addEventListener('war-reentrancy-error', () => {
            error = true;
          });
          f.addEventListener('war-change', () => {
            depth++;
            f.value = depth % 2 ? ['Apple'] : ['Banana'];
          });
          f.value = ['Cherry'];
          return { depth, error };
        },
      ],
    ],
  },
);
