import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A01-F09',
  'Item placement by line',
  'Places items on named lines or numbers for precise layouts. Conflicts are reported.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      cells[0]!.dataset.start = '2';
      cells[0]!.dataset.end = '6';
      cells[1]!.dataset.start = '8';
      cells[1]!.dataset.span = '4';
      button('Cell 1 from line 1 to 13', () => {
        cells[0]!.dataset.start = '1';
        cells[0]!.dataset.end = '13';
        log('column 1 / 13');
      });
      button('Clear', () => {
        for (const c of cells) {
          delete c.dataset.start;
          delete c.dataset.end;
        }
      });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\ncells[0]!.dataset.start = '2'; cells[0]!.dataset.end = '6';\ncells[1]!.dataset.start = '8'; cells[1]!.dataset.span = '4';\nbutton('Cell 1 from line 1 to 13', () => { cells[0]!.dataset.start = '1'; cells[0]!.dataset.end = '13'; log('column 1 / 13'); });\nbutton('Clear', () => { for (const c of cells) { delete c.dataset.start; delete c.dataset.end; } });",
  },
);
