import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A04-F02',
  'Item shortcuts',
  'With registerShortcuts the entry shortcuts work while the menu is closed.',
  {
    setup: ({ d }) => {
      d.registerShortcuts = true;
      d.items = [
        { id: 'save', label: 'Save', shortcut: 'mod+s' },
        { id: 'help', label: 'Help', shortcut: 'shift+h' },
      ];
    },
    code: "d.registerShortcuts = true;\nd.items = [{ id: 'save', label: 'Save', shortcut: 'mod+s' }, { id: 'help', label: 'Help', shortcut: 'shift+h' }];",
  },
);
