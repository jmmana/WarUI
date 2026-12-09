import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A01-F07',
  'Menu items with secondary descriptions, keyboard shortcut badges & icons',
  'Entries show an icon, a description and a keyboard hint.',
  {
    setup: ({ split }) => {
      split.items = [
        {
          id: 'save',
          label: 'Save',
          icon: '✓',
          description: 'Keeps the draft',
          shortcut: 'mod+s',
        },
        {
          id: 'print',
          label: 'Print',
          icon: '⎙',
          description: 'Opens the print view',
          shortcut: 'mod+p',
        },
      ];
    },
    code: "split.items = [\n  { id: 'save', label: 'Save', icon: '\u2713', description: 'Keeps the draft', shortcut: 'mod+s' },\n  { id: 'print', label: 'Print', icon: '\u2399', description: 'Opens the print view', shortcut: 'mod+p' },\n];",
  },
);
