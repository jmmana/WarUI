import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A06-F05',
  'Paging and infinite scroll',
  'Scroll to the end to load ten more.',
  {
    attributes: [['max-height', '180']],
    setup: ({ drop }) => {
      drop.items = Array.from({ length: 10 }, (_, i) => ({
        id: `row-${i}`,
        label: `Row ${i + 1}`,
      }));
      drop.loadMore = (offset) =>
        Promise.resolve(
          offset >= 40
            ? []
            : Array.from({ length: 10 }, (_, i) => ({
                id: `row-${offset + i}`,
                label: `Row ${offset + i + 1}`,
              })),
        );
    },
    code: 'drop.items = Array.from({ length: 10 }, (_, i) => ({ id: `row-${i}`, label: `Row ${i + 1}` }));\ndrop.loadMore = (offset) => Promise.resolve(offset >= 40 ? [] : Array.from({ length: 10 }, (_, i) => ({ id: `row-${offset + i}`, label: `Row ${offset + i + 1}` })));',
  },
);
