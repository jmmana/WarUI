import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A02-F06',
  'Separators and section labels',
  'Lines and headings organise the list.',
  {
    setup: ({ drop }) => {
      drop.items = [
        { id: 'h', label: 'File', type: 'label' },
        { id: 'a', label: 'Save' },
        { id: 's', label: '', type: 'separator' },
        { id: 'b', label: 'Print', group: 'Output' },
        { id: 'c', label: 'Export', group: 'Output' },
      ];
    },
    code: "drop.items = [{ id: 'h', label: 'File', type: 'label' }, { id: 'a', label: 'Save' }, { id: 's', label: '', type: 'separator' }, { id: 'b', label: 'Print', group: 'Output' }, { id: 'c', label: 'Export', group: 'Output' }];",
  },
);
