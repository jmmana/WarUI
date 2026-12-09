import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A01-F11',
  'Dense packing',
  'Fills holes by moving later items earlier, with a warning about visual order. Mode is optional.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      [6, 9, 6, 3, 6, 3, 3, 3].forEach((n, i) => {
        cells[i]!.dataset.span = String(n);
      });
      const rows = () => new Set(s.getMeasurements().map((m) => m.y)).size;
      button('Sparse (default)', () => {
        s.dense = false;
        log(`rows: ${rows()}`);
      });
      button('Dense packing', () => {
        s.dense = true;
        log(`rows: ${rows()}`);
      });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\n[6, 9, 6, 3, 6, 3, 3, 3].forEach((n, i) => { cells[i]!.dataset.span = String(n); });\nconst rows = () => new Set(s.getMeasurements().map((m) => m.y)).size;\nbutton('Sparse (default)', () => { s.dense = false; log(`rows: ${rows()}`); });\nbutton('Dense packing', () => { s.dense = true; log(`rows: ${rows()}`); });",
  },
);
