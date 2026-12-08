import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A09-F11',
  'Direction-aware placement and flip',
  'Start and end follow the direction.',
  {
    attributes: [
      ['placement', 'bottom-start'],
      ['collision-padding', '12'],
    ],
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
