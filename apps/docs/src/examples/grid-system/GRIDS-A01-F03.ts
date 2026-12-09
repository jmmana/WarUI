import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A01-F03',
  'Fixed, fluid and auto columns',
  'Mixes fixed widths, flexible fractions and auto-sized content in one definition. Units are validated.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      for (const c of cells) c.dataset.span = '1';
      for (const t of ['200px 1fr auto', '1fr 2fr 1fr', 'repeat(3, 1fr)', ''])
        button(t || 'default 12 columns', () => {
          s.template = t;
          log(t || 'default');
        });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\nfor (const c of cells) c.dataset.span = '1';\nfor (const t of ['200px 1fr auto', '1fr 2fr 1fr', 'repeat(3, 1fr)', '']) button(t || 'default 12 columns', () => { s.template = t; log(t || 'default'); });",
  },
);
