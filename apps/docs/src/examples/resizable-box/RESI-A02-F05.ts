import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A02-F05',
  'Aspect ratio + `minWidth`/`maxWidth` conflict-free resolution',
  'Resolves aspect-ratio resizing cleanly when hitting `minWidth`, `maxWidth`, `minHeight`, or `maxHeight` bounds so the box never violates a hard min/max bound while keeping proportions predictable.',
  {
    attributes: [
      ['aspect-ratio', '2'],
      ['min-width', '200'],
      ['max-height', '80'],
      ['width', '240'],
      ['height', '120'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Resolve the conflict', () => {
        const r = s.setSize(500, 500);
        log(`ratio 2, min width 200, max height 80: ${r.width} x ${r.height}`);
      });
      button('Drag the corner', async () => {
        await drag(s, 'se', 100, 100);
        log(size(s));
      });
    },
    code: "button('Resolve the conflict', () => { const r = s.setSize(500, 500); log(`ratio 2, min width 200, max height 80: ${r.width} x ${r.height}`); });\nbutton('Drag the corner', async () => { await drag(s, 'se', 100, 100); log(size(s)); });",
  },
);
