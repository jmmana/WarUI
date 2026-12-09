import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A03-F05',
  'Selection indicators',
  'Check, bar or dot.',
  {
    setup: ({ bar, button }) => {
      bar.items = [
        {
          id: 'file',
          label: 'File',
          children: [
            { id: 'a', label: 'Autosave', type: 'checkbox', checked: true },
          ],
        },
        { id: 'help', label: 'Help' },
      ];
      for (const indicator of ['check', 'bar', 'dot'] as const)
        button(indicator, () => {
          bar.menuOptions = { indicator };
        });
    },
    code: "bar.items = [{ id: 'file', label: 'File', children: [{ id: 'a', label: 'Autosave', type: 'checkbox', checked: true }] }, { id: 'help', label: 'Help' }];\nfor (const indicator of ['check', 'bar', 'dot'] as const) button(indicator, () => { bar.menuOptions = { indicator }; });",
  },
);
