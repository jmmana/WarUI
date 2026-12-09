import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A01-F07',
  'Container widths and padding',
  'Offers fixed and fluid containers with max widths and side padding tokens. Alignment is configurable.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      for (const c of ['none', 'sm', 'md', 'lg', 'xl', 'fluid'] as const)
        button(c, () => {
          s.container = c;
          log(
            `container ${c}: ${Math.round(s.getBoundingClientRect().width)}px host`,
          );
        });
    },
    code: "await s.updateComplete;\nfor (const c of ['none', 'sm', 'md', 'lg', 'xl', 'fluid'] as const) button(c, () => { s.container = c; log(`container ${c}: ${Math.round(s.getBoundingClientRect().width)}px host`); });",
  },
);
