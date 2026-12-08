import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A01-F05',
  'Icons, shortcuts and descriptions',
  'Each entry can carry an icon, a shortcut hint and a second line.',
  {
    setup: ({ d }) => {
      d.items = [
        {
          id: 'new',
          label: 'New file',
          icon: '+',
          shortcut: 'mod+n',
          description: 'Starts an empty document',
        },
        {
          id: 'find',
          label: 'Find',
          icon: '⌕',
          shortcut: 'mod+f',
          description: 'Searches every page',
        },
      ];
    },
    code: "d.items = [\n  { id: 'new', label: 'New file', icon: '+', shortcut: 'mod+n', description: 'Starts an empty document' },\n  { id: 'find', label: 'Find', icon: '⌕', shortcut: 'mod+f', description: 'Searches every page' },\n];",
  },
);
