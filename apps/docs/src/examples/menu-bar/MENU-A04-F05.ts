import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A04-F05',
  'Platform-aware shortcut display',
  'Modifier symbols follow the platform.',
  {
    setup: ({ bar, log, button }) => {
      bar.items = [
        {
          id: 'file',
          label: 'File',
          children: [{ id: 'f', label: 'Find', shortcut: 'mod+shift+f' }],
        },
        { id: 'help', label: 'Help' },
      ];
      button('toCommands()', () =>
        log(
          bar
            .toCommands()
            .map((c) => `${c.path} ${c.shortcut}`)
            .join('\n'),
        ),
      );
    },
    code: "bar.items = [{ id: 'file', label: 'File', children: [{ id: 'f', label: 'Find', shortcut: 'mod+shift+f' }] }, { id: 'help', label: 'Help' }];\nbutton('toCommands()', () => log(bar.toCommands().map((c) => `${c.path} ${c.shortcut}`).join('\\n')));",
  },
);
