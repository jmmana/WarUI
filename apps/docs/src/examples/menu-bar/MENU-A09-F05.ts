import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A09-F05',
  'Bidirectional text',
  'Mixed labels keep their order.',
  {
    setup: ({ bar }) => {
      bar.items = [
        { id: 'a', label: 'שלום (3)' },
        { id: 'b', label: 'report.pdf' },
        { id: 'c', label: 'مرحبا: 7' },
      ];
    },
    code: "bar.items = [{ id: 'a', label: 'שלום (3)' }, { id: 'b', label: 'report.pdf' }, { id: 'c', label: 'مرحبا: 7' }];",
  },
);
