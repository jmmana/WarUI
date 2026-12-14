import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F08',
  'Minimal reflows on tag changes',
  'Adding many tags in one setValue call renders once.',
  [],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 200 },
        (_, i) => `Item ${String(i).padStart(6, '0')}`,
      );
    },
    actions: [
      [
        'Add 30',
        (f) => {
          f.setValue((f.options as string[]).slice(0, 30));
          return { count: f.value.length };
        },
      ],
    ],
  },
);
