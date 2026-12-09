import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A01-F02',
  'Declarative menu items',
  'Entries are war-menu-item children written in markup.',
  {
    setup: ({ d, button, el }) => {
      d.items = [];
      d.innerHTML =
        '<war-menu-item item-id="copy" icon="⧉">Copy</war-menu-item><war-menu-item item-id="paste">Paste</war-menu-item><war-menu-item item-id="remove" destructive>Remove</war-menu-item>';
      button('Add an entry', () =>
        d.append(el('war-menu-item', 'Duplicate', { 'item-id': 'duplicate' })),
      );
    },
    code: "d.items = [];\nd.innerHTML = '<war-menu-item item-id=\"copy\" icon=\"⧉\">Copy</war-menu-item><war-menu-item item-id=\"paste\">Paste</war-menu-item><war-menu-item item-id=\"remove\" destructive>Remove</war-menu-item>';\nbutton('Add an entry', () => d.append(el('war-menu-item', 'Duplicate', { 'item-id': 'duplicate' })));",
  },
);
