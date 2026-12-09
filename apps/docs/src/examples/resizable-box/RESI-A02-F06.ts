import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A02-F06',
  'Narrow `320px` mobile viewport zero-overflow guarantee',
  'Ensures `WarResizableBox` renders cleanly inside a `320px` narrow viewport without causing unintended horizontal overflow or breaking handles on small screens.',
  {
    attributes: [
      ['width', '100%'],
      ['max-width', '100%'],
    ],
    setup: async (demo) => {
      const { s, log, button, el } = demo;
      const frame = el('div', '', {
        style: 'inline-size:320px;border:1px dashed gray;overflow:visible',
      });
      s.before(frame);
      frame.append(s);
      button('Drag far beyond', async () => {
        await drag(s, 'se', 400, 0);
        log(
          `frame 320px, box ${size(s)}, overflow ${frame.scrollWidth - frame.clientWidth}px`,
        );
      });
    },
    code: "const frame = el('div', '', { style: 'inline-size:320px;border:1px dashed gray;overflow:visible' });\ns.before(frame); frame.append(s);\nbutton('Drag far beyond', async () => { await drag(s, 'se', 400, 0); log(`frame 320px, box ${size(s)}, overflow ${frame.scrollWidth - frame.clientWidth}px`); });",
  },
);
