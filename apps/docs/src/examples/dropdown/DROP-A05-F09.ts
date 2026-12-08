import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A05-F09',
  'Item grouping by field',
  'Items carry a group and headings stay while scrolling.',
  {
    attributes: [
      ['sticky-headings', true],
      ['max-height', '200'],
    ],
    setup: ({ drop }) => {
      drop.items = Array.from({ length: 24 }, (_, i) => ({
        id: `n${i}`,
        label: `Item ${i + 1}`,
        group: `Group ${Math.floor(i / 6) + 1}`,
      }));
    },
    code: 'drop.items = Array.from({ length: 24 }, (_, i) => ({ id: `n${i}`, label: `Item ${i + 1}`, group: `Group ${Math.floor(i / 6) + 1}` }));',
  },
);
