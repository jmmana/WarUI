import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A01-F02',
  'Custom column counts',
  'Supports any column count such as 4, 16 or 24 per container. Nested grids reset counts.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      for (const c of cells) c.dataset.span = '1';
      for (const n of [4, 6, 12, 16])
        button(`${n} columns`, () => {
          s.columns = n;
          log(`${n} columns: ${s.columnCount}`);
        });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\nfor (const c of cells) c.dataset.span = '1';\nfor (const n of [4, 6, 12, 16]) button(`${n} columns`, () => { s.columns = n; log(`${n} columns: ${s.columnCount}`); });",
  },
);
