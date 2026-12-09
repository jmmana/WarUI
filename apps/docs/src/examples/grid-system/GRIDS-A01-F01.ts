import { warGridSystemExample, placed } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A01-F01',
  'Twelve-column grid',
  'Provides a container with a configurable number of columns, default twelve, and children that span them. Spans are validated.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      const cells = [...s.children] as HTMLElement[];
      button('Spans 3 3 3 3 (default)', () => {
        cells.forEach((c) => {
          c.dataset.span = '3';
        });
        log(`${s.columnCount} columns: ` + placed(s).slice(0, 80));
      });
      button('Spans 6 6 4 4 4 12', () => {
        [6, 6, 4, 4, 4, 12, 3, 9].forEach((n, i) => {
          cells[i]!.dataset.span = String(n);
        });
        log(placed(s).slice(0, 120));
      });
    },
    code: "await s.updateComplete;\nconst cells = [...s.children] as HTMLElement[];\nbutton('Spans 3 3 3 3 (default)', () => { cells.forEach((c) => { c.dataset.span = '3'; }); log(`${s.columnCount} columns: ` + placed(s).slice(0, 80)); });\nbutton('Spans 6 6 4 4 4 12', () => { [6, 6, 4, 4, 4, 12, 3, 9].forEach((n, i) => { cells[i]!.dataset.span = String(n); }); log(placed(s).slice(0, 120)); });",
  },
);
