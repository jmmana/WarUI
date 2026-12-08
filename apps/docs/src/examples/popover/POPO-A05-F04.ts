import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A05-F04',
  'Menu popover',
  'A menu with arrow key navigation.',
  {
    attributes: [
      ['variant', 'menu'],
      ['pattern', 'menu'],
    ],
    setup: ({ pop }) => {
      pop.items = [
        { id: 'edit', label: 'Edit' },
        { id: 'duplicate', label: 'Duplicate' },
        { id: 'archive', label: 'Archive' },
      ];
    },
    code: "pop.items = [{ id: 'edit', label: 'Edit' }, { id: 'duplicate', label: 'Duplicate' }, { id: 'archive', label: 'Archive' }];",
  },
);
