import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A05-F05',
  'Mega menu layout',
  'Items flow into three columns and arrows move across them.',
  {
    attributes: [['columns', '3']],
    setup: ({ drop }) => {
      drop.items = Array.from({ length: 12 }, (_, i) => ({
        id: `row-${i}`,
        label: `Row ${i + 1}`,
      }));
    },
    code: 'drop.items = Array.from({ length: 12 }, (_, i) => ({ id: `row-${i}`, label: `Row ${i + 1}` }));',
  },
);
