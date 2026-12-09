import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A02-F02',
  'Containing resize within parent boundary (`constrainToParent`)',
  'Constrains resizing within the parent container\'s inner bounds when `constrainToParent="true"` (default `false`) so dragging a handle never pushes the box wider or taller than its parent frame.',
  {
    attributes: [['constrain-to-parent', '']],
    setup: async (demo) => {
      const { s, log, button, el } = demo;
      const frame = el('div', '', {
        style:
          'inline-size:380px;block-size:260px;border:1px dashed gray;position:relative',
      });
      s.before(frame);
      frame.append(s);
      button('Drag far beyond the parent', async () => {
        await drag(s, 'se', 500, 500);
        log(`parent 380 x 260, box ${size(s)}`);
      });
    },
    code: "const frame = el('div', '', { style: 'inline-size:380px;block-size:260px;border:1px dashed gray;position:relative' });\ns.before(frame); frame.append(s);\nbutton('Drag far beyond the parent', async () => { await drag(s, 'se', 500, 500); log(`parent 380 x 260, box ${size(s)}`); });",
  },
);
