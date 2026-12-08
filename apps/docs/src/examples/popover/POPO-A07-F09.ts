import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A07-F09',
  'High contrast and forced colours',
  'High contrast uses system colours, so forced-colours mode keeps every state visible.',
  {
    attributes: [
      ['theme', 'high-contrast'],
      ['pattern', 'listbox'],
    ],
    setup: ({ pop }) => {
      pop.items = [
        { id: 'a', label: 'Selected' },
        { id: 'b', label: 'Other' },
        { id: 'c', label: 'Disabled', disabled: true },
      ];
      pop.value = 'a';
    },
    code: "pop.items = [{ id: 'a', label: 'Selected' }, { id: 'b', label: 'Other' }, { id: 'c', label: 'Disabled', disabled: true }];\npop.value = 'a';",
  },
);
