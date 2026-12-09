import {
  warResizableBoxExample,
  slider,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A02-F07',
  'Responsive sizing across mobile, tablet & desktop widths',
  'Adapts `WarResizableBox` cleanly across mobile (`375px`), tablet (`768px`), and desktop (`1200px`) container widths while keeping resize handles and slotted content well-proportioned.',
  {
    attributes: [
      ['width', '100%'],
      ['max-width', '720'],
      ['height', '180'],
    ],
    setup: async (demo) => {
      const { s, log, el } = demo;
      const frame = el('div', '', { style: 'inline-size:100%' });
      s.before(frame);
      frame.append(s);
      slider(demo, 'Container px', 280, 900, 600, (n) => {
        frame.style.inlineSize = `${n}px`;
        log(`container ${n}px: box ${size(s)}`);
      });
    },
    code: "const frame = el('div', '', { style: 'inline-size:100%' });\ns.before(frame); frame.append(s);\nslider(demo, 'Container px', 280, 900, 600, (n) => { frame.style.inlineSize = `${n}px`; log(`container ${n}px: box ${size(s)}`); });",
  },
);
