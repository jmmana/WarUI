import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A09-F05',
  'Bidirectional item text',
  'Each label is isolated.',
  {
    setup: ({ drop }) => {
      drop.items = [
        { id: '1', label: 'שלום (3)' },
        { id: '2', label: 'report.pdf' },
        { id: '3', label: 'مرحبا: 7' },
      ];
    },
    code: "drop.items = [{ id: '1', label: 'שלום (3)' }, { id: '2', label: 'report.pdf' }, { id: '3', label: 'مرحبا: 7' }];",
  },
);
