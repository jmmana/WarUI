import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A02-F10',
  'Scroll-container safety when resizable boxes sit inside scrolling regions',
  'Renders and resizes cleanly inside scrollable containers (`overflow: auto` / `scroll`) without clipping handles or causing erratic scroll jumps during resize.',
  {
    setup: async (demo) => {
      const { s, log, button, el } = demo;
      const frame = el('div', '', {
        style:
          'inline-size:420px;block-size:240px;overflow:auto;border:1px dashed gray',
      });
      s.before(frame);
      frame.append(s);
      button('Make the box larger than the frame', async () => {
        await drag(s, 'se', 200, 150);
        log(
          `frame scrolls: ${frame.scrollWidth > frame.clientWidth}, box ${size(s)}`,
        );
      });
    },
    code: "const frame = el('div', '', { style: 'inline-size:420px;block-size:240px;overflow:auto;border:1px dashed gray' });\ns.before(frame); frame.append(s);\nbutton('Make the box larger than the frame', async () => { await drag(s, 'se', 200, 150); log(`frame scrolls: ${frame.scrollWidth > frame.clientWidth}, box ${size(s)}`); });",
  },
);
