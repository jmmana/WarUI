import { warGridSystemExample, placed } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A01-F08',
  'Spanning rows and columns',
  'Lets items span several columns and rows with start and end lines. Overlaps are reported.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      cells[0]!.dataset.span = '6';
      cells[0]!.dataset.rowSpan = '2';
      cells[1]!.dataset.span = '3';
      cells[2]!.dataset.span = '3';
      button('Row span 3 on cell 1', () => {
        cells[0]!.dataset.rowSpan = '3';
        log(placed(s).slice(0, 100));
      });
      button('Column span 12 on cell 4', () => {
        cells[3]!.dataset.span = '12';
        log(placed(s).slice(0, 100));
      });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\ncells[0]!.dataset.span = '6'; cells[0]!.dataset.rowSpan = '2';\ncells[1]!.dataset.span = '3';\ncells[2]!.dataset.span = '3';\nbutton('Row span 3 on cell 1', () => { cells[0]!.dataset.rowSpan = '3'; log(placed(s).slice(0, 100)); });\nbutton('Column span 12 on cell 4', () => { cells[3]!.dataset.span = '12'; log(placed(s).slice(0, 100)); });",
  },
);
