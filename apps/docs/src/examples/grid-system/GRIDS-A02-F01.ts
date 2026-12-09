import { warGridSystemExample, slider } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A02-F01',
  'Breakpoint-based spans',
  'Sets spans per breakpoint such as xs, sm, md, lg and xl. Missing values inherit upward.',
  {
    attributes: [['debug', '']],
    setup: async (demo) => {
      const { s, log } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      cells.forEach((c) => {
        c.dataset.span = '12 md:6 lg:3';
      });
      slider(demo, 'Width %', 30, 100, 100, (n) => {
        s.style.inlineSize = `${n}%`;
        log(`${n}%: ${s.breakpoint}`);
      });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\ncells.forEach((c) => { c.dataset.span = '12 md:6 lg:3'; });\nslider(demo, 'Width %', 30, 100, 100, (n) => { s.style.inlineSize = `${n}%`; log(`${n}%: ${s.breakpoint}`); });",
  },
);
