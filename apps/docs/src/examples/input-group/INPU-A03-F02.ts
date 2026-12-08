import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A03-F02',
  'Dropdown menu button',
  'A menu button lists extra actions.',
  {
    attributes: [['label', 'Export']],
    setup: ({ g }) => {
      g.menuItems = [
        { id: 'csv', label: 'As CSV' },
        { id: 'json', label: 'As JSON' },
      ];
    },
    code: "g.menuItems = [{ id: 'csv', label: 'As CSV' }, { id: 'json', label: 'As JSON' }];",
  },
);
