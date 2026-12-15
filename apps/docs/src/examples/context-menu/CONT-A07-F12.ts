import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A07-F12',
  'Diagnostics for unlabelled items',
  'validate() lists the problems.',
  {
    setup: ({ menu, log, button }) => {
      menu.items = [
        { id: 'a', label: '' },
        { id: 'b', label: 'Fine' },
        { id: 'b', label: 'Again' },
      ];
      button('validate()', async () => log((await menu.validate()).join('\n')));
    },
    code: "menu.items = [{ id: 'a', label: '' }, { id: 'b', label: 'Fine' }, { id: 'b', label: 'Again' }];\nbutton('validate()', async () => log((await menu.validate()).join('\\n')));",
  },
);
