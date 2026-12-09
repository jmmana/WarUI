import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A02-F10',
  'Item density and compact mode',
  'Compare densities.',
  {
    attributes: [['close-on-outside', 'false']],
    setup: ({ menu, area, button }) => {
      for (const value of ['compact', 'comfortable', 'spacious'] as const)
        button(value, () => {
          menu.density = value;
          void menu.openForElement(area);
        });
    },
    code: "for (const value of ['compact', 'comfortable', 'spacious'] as const) button(value, () => { menu.density = value; void menu.openForElement(area); });",
  },
);
