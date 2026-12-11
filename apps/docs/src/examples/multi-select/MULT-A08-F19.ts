import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A08-F19',
  'Deferred apply mode with Apply/Cancel footer',
  'Changes are a draft until Apply; Cancel and Escape discard them.',
  [],
  {
    setup: (f) => {
      f.applyMode = 'deferred';
      f.show();
    },
    actions: [
      ['Pick one', (f) => ({ changed: f.select('Austria') })],
      [
        'Cancel',
        (f) => {
          f.cancel();
          return { value: f.value };
        },
      ],
    ],
  },
);
