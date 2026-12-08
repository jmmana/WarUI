import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A08-F07',
  'Density presets',
  'Compact or comfortable.',
  {
    attributes: [['close-on-outside', 'false']],
    setup: ({ menu, area, button }) => {
      for (const value of ['compact', 'comfortable'] as const)
        button(value, () => {
          menu.density = value;
          void menu.openForElement(area);
        });
    },
    code: "for (const value of ['compact', 'comfortable'] as const) button(value, () => { menu.density = value; void menu.openForElement(area); });",
  },
);
