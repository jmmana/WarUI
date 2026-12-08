import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A02-F07',
  'Checked and radio-style items',
  'Check marks reflect the state.',
  {
    attributes: [['close-on-select', 'false']],
    setup: ({ menu }) => {
      menu.items = [
        { id: 'g', label: 'Grid', type: 'checkbox', checked: true },
        {
          id: 's',
          label: 'Small icons',
          type: 'radio',
          radioGroup: 'i',
          checked: true,
        },
        { id: 'l', label: 'Large icons', type: 'radio', radioGroup: 'i' },
      ];
    },
    code: "menu.items = [{ id: 'g', label: 'Grid', type: 'checkbox', checked: true }, { id: 's', label: 'Small icons', type: 'radio', radioGroup: 'i', checked: true }, { id: 'l', label: 'Large icons', type: 'radio', radioGroup: 'i' }];",
  },
);
