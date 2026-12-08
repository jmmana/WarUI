import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A02-F07',
  'Portal and stacking',
  'The anchor sits in a clipping box, yet the panel is drawn in the top layer above everything.',
  {
    attributes: [['z-index', '3000']],
    setup: ({ pop, stage, el }) => {
      const box = el('div', '', {
        style:
          'overflow:hidden;block-size:3.5rem;padding:.5rem;border:2px solid',
      });
      box.append(pop);
      stage.append(box);
    },
    code: "const box = el('div', '', { style: 'overflow:hidden;block-size:3.5rem;padding:.5rem;border:2px solid' });\nbox.append(pop);\nstage.append(box);",
  },
);
