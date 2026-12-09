import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A01-F08',
  'Axis lock (`axis="both" | "horizontal" | "vertical"`)',
  'Constrains resizing to `both` dimensions (default), `horizontal` width only, or `vertical` height only (`axis="both" | "horizontal" | "vertical"`), simplifying single-axis sidebars, drawers, or horizo',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const a of ['both', 'horizontal', 'vertical'] as const)
        button(`axis ${a}`, async () => {
          s.axis = a;
          s.handles = 'all';
          await s.updateComplete;
          log(`${a}: ${s.getHandles().join(', ')}`);
        });
    },
    code: "for (const a of ['both', 'horizontal', 'vertical'] as const) button(`axis ${a}`, async () => { s.axis = a; s.handles = 'all'; await s.updateComplete; log(`${a}: ${s.getHandles().join(', ')}`); });",
  },
);
