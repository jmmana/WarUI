import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A03-F04',
  'Switch items',
  'A switch item toggles on and off and reports its state.',
  {
    setup: ({ bar, stage, log, button }) => {
      bar.items = [
        {
          id: 'view',
          label: 'View',
          children: [
            { id: 'dark', label: 'Dark mode', type: 'switch' },
            { id: 'wrap', label: 'Wrap lines', type: 'switch', checked: true },
          ],
        },
      ];
      void stage;
    },
    code: "bar.items = [{ id: 'view', label: 'View', children: [{ id: 'dark', label: 'Dark mode', type: 'switch' }, { id: 'wrap', label: 'Wrap lines', type: 'switch', checked: true }] }];",
  },
);
