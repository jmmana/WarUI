import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F13',
  'Virtualized option list',
  '100,000 options render as a small window of rows.',
  [['virtual-scroll', true]],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 100000 },
        (_, i) => `Item ${String(i).padStart(6, '0')}`,
      );
    },
    actions: [
      [
        'Open',
        (f) => {
          f.show();
        },
      ],
      [
        'Rendered rows',
        (f) => ({
          rows: f.shadowRoot?.querySelectorAll('[part~=option]').length,
        }),
      ],
    ],
  },
);
