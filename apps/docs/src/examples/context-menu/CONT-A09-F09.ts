import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A09-F09',
  'Direction-aware icon and shortcut alignment',
  'Icons lead and hints trail in both directions.',
  {
    setup: ({ menu, area, button }) => {
      for (const dir of ['ltr', 'rtl'])
        button(dir, () => {
          menu.setAttribute('dir', dir);
          void menu.openForElement(area);
        });
    },
    code: "for (const dir of ['ltr', 'rtl']) button(dir, () => { menu.setAttribute('dir', dir); void menu.openForElement(area); });",
  },
);
