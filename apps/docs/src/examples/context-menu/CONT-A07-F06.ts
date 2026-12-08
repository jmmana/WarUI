import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A07-F06',
  'Reduced motion',
  'Reduce opens and closes instantly.',
  {
    attributes: [
      ['duration', '400'],
      ['transition', 'scale'],
    ],
    setup: ({ menu, area, button }) => {
      for (const value of ['auto', 'reduce', 'full'] as const)
        button(value, () => {
          menu.motion = value;
          void menu.openForElement(area);
        });
    },
    code: "for (const value of ['auto', 'reduce', 'full'] as const) button(value, () => { menu.motion = value; void menu.openForElement(area); });",
  },
);
