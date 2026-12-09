import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A06-F02',
  'Automatic `auto`, `light`, `dark` & `high-contrast` theme support (`theme`)',
  'Synchronizes `WarResizableBox` surfaces, borders, handles, and badges automatically with `data-theme="dark"`, `.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const t of ['auto', 'light', 'dark', 'high-contrast'] as const)
        button(t, async () => {
          s.theme = t;
          await s.updateComplete;
          log(`${t} -> ${s.resolvedTheme}`);
        });
    },
    code: "for (const t of ['auto', 'light', 'dark', 'high-contrast'] as const) button(t, async () => { s.theme = t; await s.updateComplete; log(`${t} -> ${s.resolvedTheme}`); });",
  },
);
