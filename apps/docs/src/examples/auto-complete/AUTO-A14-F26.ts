import { AutoCompleteBidirectionalPager } from '@warlockcode/warui';
import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F26',
  'Bidirectional paging with a starting cursor',
  'AutoCompleteBidirectionalPager opens at the current value and loads earlier pages while the user scrolls up.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta'];
    },
    actions: [
      [
        'Open at 100, load previous',
        async () => {
          const pager = new AutoCompleteBidirectionalPager(
            async (offset, size) => ({
              items: Array.from(
                { length: size },
                (_, i) => `Country ${offset + i}`,
              ),
            }),
            20,
          );
          await pager.open(100);
          const prepended = await pager.loadPrevious();
          return {
            first: pager.items[0],
            prepended,
            count: pager.items.length,
          };
        },
      ],
    ],
  },
);
