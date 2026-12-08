import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A04-F11',
  'Initial highlight on open',
  'Choose what is highlighted first.',
  {
    setup: ({ menu, area, button }) => {
      for (const value of ['first', 'last', 'none'] as const)
        button(value, () => {
          menu.initialFocus = value;
          void menu.openForElement(area);
        });
    },
    code: "for (const value of ['first', 'last', 'none'] as const) button(value, () => { menu.initialFocus = value; void menu.openForElement(area); });",
  },
);
