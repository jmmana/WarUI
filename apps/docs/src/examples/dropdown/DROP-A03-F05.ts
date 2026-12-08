import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A03-F05',
  'Portal and layering',
  'The list escapes a clipping box through the top layer.',
  {
    setup: ({ drop, stage, el }) => {
      const box = el('div', '', {
        style:
          'overflow:hidden;block-size:3.5rem;padding:.5rem;border:2px solid',
      });
      box.append(drop);
      stage.append(box);
    },
    code: "const box = el('div', '', { style: 'overflow:hidden;block-size:3.5rem;padding:.5rem;border:2px solid' });\nbox.append(drop);\nstage.append(box);",
  },
);
