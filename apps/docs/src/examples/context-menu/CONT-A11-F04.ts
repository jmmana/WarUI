import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A11-F04',
  'Error isolation',
  'A throwing action is reported and the menu keeps working.',
  {
    setup: ({ menu, log }) => {
      menu.items = [
        {
          id: 'bad',
          label: 'Throws',
          action: () => {
            throw new Error('boom');
          },
        },
        { id: 'ok', label: 'Works', action: () => log('still fine') },
      ];
    },
    code: "menu.items = [{ id: 'bad', label: 'Throws', action: () => { throw new Error('boom'); } }, { id: 'ok', label: 'Works', action: () => log('still fine') }];",
  },
);
