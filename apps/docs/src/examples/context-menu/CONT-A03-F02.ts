import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A03-F02',
  'Trigger-anchored positioning',
  'Open next to the area itself.',
  {
    setup: ({ menu, area, button }) => {
      for (const value of ['bottom-start', 'top-start', 'right-start'] as const)
        button(value, () => {
          menu.placement = value;
          void menu.openForElement(area);
        });
    },
    code: "for (const value of ['bottom-start', 'top-start', 'right-start'] as const) button(value, () => { menu.placement = value; void menu.openForElement(area); });",
  },
);
