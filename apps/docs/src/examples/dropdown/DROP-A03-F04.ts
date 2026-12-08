import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A03-F04',
  'Maximum height and scrolling',
  'The list scrolls and the active item stays visible.',
  {
    attributes: [['max-height', '180']],
    setup: ({ drop }) => {
      drop.items = Array.from({ length: 40 }, (_, i) => ({
        id: `row-${i}`,
        label: `Row ${i + 1}`,
      }));
    },
    code: 'drop.items = Array.from({ length: 40 }, (_, i) => ({ id: `row-${i}`, label: `Row ${i + 1}` }));',
  },
);
