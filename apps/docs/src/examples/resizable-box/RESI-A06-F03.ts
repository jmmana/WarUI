import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A06-F03',
  'Density presets (`density="compact" | "comfortable" | "spacious"`)',
  'Provides three built-in density presets (`density="compact" | "comfortable" | "spacious"`, default `"comfortable"`) adjusting handle thickness, padding, and badge scale\u2014inheriting automatically from `',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const d of ['compact', 'comfortable', 'spacious'] as const)
        button(d, async () => {
          s.density = d;
          await s.updateComplete;
          log(
            `${d}: padding ${getComputedStyle(s.shadowRoot!.querySelector('[part=content]')!).padding}`,
          );
        });
    },
    code: "for (const d of ['compact', 'comfortable', 'spacious'] as const) button(d, async () => { s.density = d; await s.updateComplete; log(`${d}: padding ${getComputedStyle(s.shadowRoot!.querySelector('[part=content]')!).padding}`); });",
  },
);
