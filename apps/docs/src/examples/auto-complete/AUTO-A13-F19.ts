import { AutoCompleteVirtualPages } from '@warlockcode/warui';
import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A13-F19',
  'Lazy remote data with virtual paging',
  'AutoCompleteVirtualPages fetches only the pages a scroll range needs from a 2,000,000 row catalogue.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta'];
    },
    actions: [
      [
        'Fetch rows 1,000,000 to 1,000,040',
        async () => {
          const pages = new AutoCompleteVirtualPages(
            async (offset, size) => ({
              items: Array.from(
                { length: size },
                (_, i) => `Item ${offset + i}`,
              ),
              total: 2000000,
            }),
            50,
            2000000,
          );
          await pages.ensureRange(1000000, 1000040);
          return { loadedPages: pages.loadedPages, row: pages.get(1000001) };
        },
      ],
    ],
  },
);
