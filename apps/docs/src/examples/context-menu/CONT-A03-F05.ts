import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A03-F05',
  'Portal rendering to escape overflow',
  'The menu is not clipped by its box.',
  {
    setup: ({ menu, stage, el }) => {
      const box = el('div', '', {
        style: 'overflow:hidden;block-size:6rem;border:2px solid',
      });
      box.append(menu);
      stage.append(box);
    },
    code: "const box = el('div', '', { style: 'overflow:hidden;block-size:6rem;border:2px solid' });\nbox.append(menu);\nstage.append(box);",
  },
);
