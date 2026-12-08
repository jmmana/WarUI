import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A04-F10',
  'Pagination and load more',
  'More options load a page at a time.',
  {
    attributes: [
      ['label', 'Paged'],
      ['page-size', '5'],
      ['total-count', '20'],
      ['show-count', true],
      ['visible-rows', '6'],
    ],
    setup: ({ s }) => {
      const page = (offset: number) =>
        Array.from(
          { length: Math.min(5, 20 - offset) },
          (_, i) => `Record ${offset + i + 1}`,
        );
      s.items = page(0);
      s.loadMore = async (offset) => page(offset);
    },
    code: 'const page = (offset: number) => Array.from({ length: Math.min(5, 20 - offset) }, (_, i) => `Record ${offset + i + 1}`);\ns.items = page(0);\ns.loadMore = async (offset) => page(offset);',
  },
);
