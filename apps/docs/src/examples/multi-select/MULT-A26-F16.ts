import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F16',
  'Large dataset virtualization with live metrics',
  'virtual-scroll keeps the rendered rows constant for any option count.',
  [['virtual-scroll', true]],
  {
    setup: (f) => {
      f.options = Array.from({ length: 10000 }, (_, i) => `Item ${i}`);
    },
    actions: [
      [
        'Open',
        async (f) => {
          f.show();
          await f.updateComplete;
          return {
            rows: f.shadowRoot?.querySelectorAll('[part~=option]').length,
          };
        },
      ],
    ],
  },
);
