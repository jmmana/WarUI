import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A01-F06',
  'Close on item activation',
  'Pin keeps the list open; the other items close it.',
  {
    setup: ({ drop }) => {
      drop.items = [
        { id: 'pin', label: 'Pin (stays open)', keepOpen: true },
        { id: 'done', label: 'Done (closes)' },
      ];
    },
    code: "drop.items = [{ id: 'pin', label: 'Pin (stays open)', keepOpen: true }, { id: 'done', label: 'Done (closes)' }];",
  },
);
