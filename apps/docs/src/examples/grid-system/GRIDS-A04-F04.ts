import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A04-F04',
  'Dashboard layouts',
  'Supports draggable and resizable widgets on a grid with collision handling and compaction. Layout is data.',
  {
    attributes: [
      ['mode', 'dashboard'],
      ['reorderable', ''],
      ['resizable-cells', ''],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      const cells = [...s.children] as HTMLElement[];
      [
        [6, 2],
        [3, 1],
        [3, 1],
        [3, 2],
        [3, 1],
        [6, 1],
        [3, 1],
        [3, 1],
      ].forEach(([c, r], i) => {
        cells[i]!.dataset.span = String(c);
        cells[i]!.dataset.rowSpan = String(r);
      });
      button('Grid mode', () => {
        s.mode = 'grid';
        log('plain grid');
      });
      button('Dashboard mode', () => {
        s.mode = 'dashboard';
        log('dense packing, rows of 6rem');
      });
    },
    code: "await s.updateComplete;\nconst cells = [...s.children] as HTMLElement[];\n[[6, 2], [3, 1], [3, 1], [3, 2], [3, 1], [6, 1], [3, 1], [3, 1]].forEach(([c, r], i) => { cells[i]!.dataset.span = String(c); cells[i]!.dataset.rowSpan = String(r); });\nbutton('Grid mode', () => { s.mode = 'grid'; log('plain grid'); });\nbutton('Dashboard mode', () => { s.mode = 'dashboard'; log('dense packing, rows of 6rem'); });",
  },
);
