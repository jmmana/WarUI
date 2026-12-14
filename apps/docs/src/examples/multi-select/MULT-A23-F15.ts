import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F15',
  'Native select fallback',
  'native-fallback mobile swaps the field for a native multiple select on small screens.',
  [['native-fallback', 'mobile']],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Mobile',
        async (f) => {
          f.updateViewport(400);
          await f.updateComplete;
          return { native: !!f.shadowRoot?.querySelector('select') };
        },
      ],
      [
        'Desktop',
        async (f) => {
          f.updateViewport(1200);
          await f.updateComplete;
          return { native: !!f.shadowRoot?.querySelector('select') };
        },
      ],
    ],
  },
);
