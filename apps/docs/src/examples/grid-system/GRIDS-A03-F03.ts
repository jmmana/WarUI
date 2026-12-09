import { warGridSystemExample, placed } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A03-F03',
  'Offsets and push or pull',
  'Offsets items by empty columns, as in classic grids, without extra markup. Values are validated.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      cells.forEach((c) => {
        c.dataset.span = '4';
      });
      cells[0]!.dataset.offset = '4';
      button('Offset 2 on cell 1', () => {
        cells[0]!.dataset.offset = '2';
        log(placed(s).slice(0, 60));
      });
      button('Offset 8 on cell 1', () => {
        cells[0]!.dataset.offset = '8';
        log(placed(s).slice(0, 60));
      });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\ncells.forEach((c) => { c.dataset.span = '4'; });\ncells[0]!.dataset.offset = '4';\nbutton('Offset 2 on cell 1', () => { cells[0]!.dataset.offset = '2'; log(placed(s).slice(0, 60)); });\nbutton('Offset 8 on cell 1', () => { cells[0]!.dataset.offset = '8'; log(placed(s).slice(0, 60)); });",
  },
);
