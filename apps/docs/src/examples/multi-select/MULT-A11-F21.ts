import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A11-F21',
  'Scroll position restoration on reopen',
  'restoreScroll remembers the offset and active option between openings.',
  [],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 5000 },
        (_, i) => `Item ${String(i).padStart(4, '0')}`,
      );
      f.virtualScroll = true;
      f.restoreScroll = true;
      f.show();
    },
    actions: [
      [
        'Scroll then reopen',
        async (f) => {
          await f.scrollToOption('Item 2500', 'start');
          f.hide();
          f.show();
          return { reopened: true };
        },
      ],
    ],
  },
);
