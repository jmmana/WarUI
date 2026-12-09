import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A03-F11',
  'Paging with Load-More',
  'The last row loads the next page of 20.',
  [['popup-max-height', '200']],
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
