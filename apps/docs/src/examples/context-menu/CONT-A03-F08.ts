import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A03-F08',
  'Sticky positioning while scrolling',
  'Open, then scroll the box.',
  {
    attributes: [
      ['placement', 'bottom-start'],
      ['close-on-outside', 'false'],
    ],
    setup: ({ menu, area, stage, button, el }) => {
      const box = el('div', '', {
        style: 'block-size:9rem;overflow:auto;border:1px solid',
      });
      const inner = el('div', '', {
        style: 'block-size:30rem;padding-block-start:2rem',
      });
      inner.append(menu);
      box.append(inner);
      stage.append(box);
      button('Open menu', () => void menu.openForElement(area));
    },
    code: "const box = el('div', '', { style: 'block-size:9rem;overflow:auto;border:1px solid' });\nconst inner = el('div', '', { style: 'block-size:30rem;padding-block-start:2rem' });\ninner.append(menu);\nbox.append(inner);\nstage.append(box);\nbutton('Open menu', () => void menu.openForElement(area));",
  },
);
