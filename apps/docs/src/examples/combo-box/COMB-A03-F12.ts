import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A03-F12',
  'Infinite Scroll with Virtualization',
  'Scrolling near the end loads the next page, with virtualized rows.',
  [
    ['infinite-scroll', true],
    ['virtual-scroll', true],
    ['list-height', '200'],
  ],
  {
    options: [],
    setup: (box) => {
      box.sourceOptions = { fetchOnFocus: true };
      box.dataSource = async ({ query, offset }) => {
        await new Promise((done) => setTimeout(done, 200));
        const all = Array.from(
          { length: 95 },
          (_, i) => `Item ${i + 1}`,
        ).filter((n) => n.toLowerCase().includes(query.toLowerCase()));
        const items = all.slice(offset, offset + 20);
        return {
          items,
          total: all.length,
          nextCursor: offset + 20 < all.length ? offset + 20 : null,
        };
      };
    },
  },
);
