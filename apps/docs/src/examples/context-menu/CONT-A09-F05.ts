import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A09-F05',
  'Bidirectional text isolation',
  'Mixed labels keep their order.',
  {
    setup: ({ menu }) => {
      menu.items = [
        { id: '1', label: 'שלום (3)' },
        { id: '2', label: 'report.pdf', description: 'مرحبا 7' },
      ];
    },
    code: "menu.items = [{ id: '1', label: 'שלום (3)' }, { id: '2', label: 'report.pdf', description: 'مرحبا 7' }];",
  },
);
