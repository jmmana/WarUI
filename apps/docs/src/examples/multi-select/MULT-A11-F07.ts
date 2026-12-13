import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A11-F07',
  'Programmatic scrollToOption API',
  'scrollToOption scrolls by key or index and resolves when done.',
  [],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 5000 },
        (_, i) => `Item ${String(i).padStart(4, '0')}`,
      );
      f.virtualScroll = true;
      f.show();
    },
    actions: [
      [
        'Scroll to 4000',
        async (f) => ({ found: await f.scrollToOption('Item 4000', 'start') }),
      ],
    ],
  },
);
