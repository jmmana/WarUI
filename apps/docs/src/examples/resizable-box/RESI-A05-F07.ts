import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A05-F07',
  'WCAG 2.2 AA contrast on borders, handles & overlays',
  'Ensures borders, resize handle affordances, size badges/readouts, and focus indicators meet WCAG 2.2 AA contrast ($\\ge 3:1$ for graphical boundaries/indicators and $\\ge 4.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const t of ['light', 'dark', 'high-contrast'] as const)
        button(t, async () => {
          s.theme = t;
          await s.updateComplete;
          log(
            `${t}: border ${getComputedStyle(s.shadowRoot!.querySelector('.box')!).borderColor}`,
          );
        });
    },
    code: "for (const t of ['light', 'dark', 'high-contrast'] as const) button(t, async () => { s.theme = t; await s.updateComplete; log(`${t}: border ${getComputedStyle(s.shadowRoot!.querySelector('.box')!).borderColor}`); });",
  },
);
