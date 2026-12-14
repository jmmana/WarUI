import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A11-F22',
  'Stable updates to live option data',
  'With anchor-on-update the first visible row stays still while rows are inserted above.',
  [
    ['virtual-scroll', true],
    ['anchor-on-update', true],
  ],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 20000 },
        (_, i) => `Item ${String(i).padStart(6, '0')}`,
      );
    },
    actions: [
      [
        'Show',
        (f) => {
          f.show();
        },
      ],
      [
        'Insert 50 at top',
        (f) => {
          f.options = [
            ...Array.from({ length: 50 }, (_, i) => `New ${i}`),
            ...(f.options as string[]),
          ];
        },
      ],
    ],
  },
);
