import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A01-F01',
  'Configurable directional resize handles (`handles`)',
  'Configures which edges and corners expose interactive resize handles (`handles`, supporting directional tokens such as `"e"`, `"s"`, `"se"`, `"w"`, `"n"`, `"ne"`, `"nw"`, `"sw"`, or shorthand presets',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      for (const h of ['e', 's', 'se', 'n w', 'all', 'none'])
        button(`handles: ${h}`, async () => {
          s.handles = h;
          await s.updateComplete;
          log(`${h}: ${s.getHandles().join(', ') || 'no handles'}`);
        });
    },
    code: "await s.updateComplete;\nfor (const h of ['e', 's', 'se', 'n w', 'all', 'none']) button(`handles: ${h}`, async () => { s.handles = h; await s.updateComplete; log(`${h}: ${s.getHandles().join(', ') || 'no handles'}`); });",
  },
);
