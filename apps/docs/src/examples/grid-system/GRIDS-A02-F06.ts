import { warGridSystemExample, slider } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A02-F06',
  'Columns per breakpoint',
  'Changes the column count by breakpoint such as 1, 2 and 4. Transitions are smooth.',
  {
    attributes: [['debug', '']],
    setup: async (demo) => {
      const { s, log } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      for (const c of cells) c.dataset.span = '1';
      s.columnsAt = { base: 1, sm: 2, md: 4, lg: 6 };
      slider(demo, 'Width %', 20, 100, 100, (n) => {
        s.style.inlineSize = `${n}%`;
        log(`${n}%: ${s.breakpoint} = ${s.columnCount} columns`);
      });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\nfor (const c of cells) c.dataset.span = '1';\ns.columnsAt = { base: 1, sm: 2, md: 4, lg: 6 };\nslider(demo, 'Width %', 20, 100, 100, (n) => { s.style.inlineSize = `${n}%`; log(`${n}%: ${s.breakpoint} = ${s.columnCount} columns`); });",
  },
);
