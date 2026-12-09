import {
  warResizableBoxExample,
  slider,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A03-F08',
  'Bounded min/max dimension inspector & live feedback',
  'Demonstrates a `WarResizableBox` with explicit `minWidth`, `maxWidth`, `minHeight`, and `maxHeight` bounds and live indicator when a dimension reaches its minimum or maximum clamp limit.',
  {
    attributes: [['show-size-badge', 'always']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      slider(demo, 'Min width', 60, 300, 120, (n) => {
        s.minWidth = n;
        log(`min ${n}: ${size(s)}`);
      });
      slider(demo, 'Max width', 300, 700, 600, (n) => {
        s.maxWidth = n;
        log(`max ${n}: ${size(s)}`);
      });
      button('Drag very large', async () => {
        await drag(s, 'se', 900, 0);
        log(size(s));
      });
    },
    code: "slider(demo, 'Min width', 60, 300, 120, (n) => { s.minWidth = n; log(`min ${n}: ${size(s)}`); });\nslider(demo, 'Max width', 300, 700, 600, (n) => { s.maxWidth = n; log(`max ${n}: ${size(s)}`); });\nbutton('Drag very large', async () => { await drag(s, 'se', 900, 0); log(size(s)); });",
  },
);
