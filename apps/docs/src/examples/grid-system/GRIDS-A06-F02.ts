import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A06-F02',
  'Light, dark and auto themes',
  'Ships light and dark themes that follow the system or a page setting and switch without flicker. Every colour in the WarGridSystem is tuned for each theme.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const t of ['light', 'dark', 'auto'] as const)
        button(t, async () => {
          s.theme = t;
          await s.updateComplete;
          log(`theme=${t}, resolved ${s.resolvedTheme}`);
        });
    },
    code: "for (const t of ['light', 'dark', 'auto'] as const) button(t, async () => { s.theme = t; await s.updateComplete; log(`theme=${t}, resolved ${s.resolvedTheme}`); });",
  },
);
