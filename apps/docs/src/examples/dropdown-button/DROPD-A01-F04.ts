import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A01-F04',
  'Menu groups and headings',
  'Entries that share a group are listed under its heading.',
  {
    setup: ({ d }) => {
      d.items = [
        { id: 'new', label: 'New', group: 'File' },
        { id: 'open', label: 'Open', group: 'File' },
        { id: 'cut', label: 'Cut', group: 'Edit' },
        { id: 'paste', label: 'Paste', group: 'Edit' },
      ];
    },
    code: "d.items = [\n  { id: 'new', label: 'New', group: 'File' },\n  { id: 'open', label: 'Open', group: 'File' },\n  { id: 'cut', label: 'Cut', group: 'Edit' },\n  { id: 'paste', label: 'Paste', group: 'Edit' },\n];",
  },
);
