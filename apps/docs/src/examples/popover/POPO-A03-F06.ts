import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A03-F06',
  'Lists, menus and pickers',
  'Use arrows, Home, End or a letter, then Enter.',
  {
    attributes: [['pattern', 'listbox']],
    setup: ({ pop }) => {
      pop.items = [
        { id: 'low', label: 'Low' },
        { id: 'medium', label: 'Medium' },
        { id: 'high', label: 'High', disabled: true },
      ];
    },
    code: "pop.items = [{ id: 'low', label: 'Low' }, { id: 'medium', label: 'Medium' }, { id: 'high', label: 'High', disabled: true }];",
  },
);
