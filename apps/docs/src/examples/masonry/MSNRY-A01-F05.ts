import { warMasonryExample, slider } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A01-F05',
  'Auto-fit column width',
  'Instead of a fixed column count, calculates the maximum number of columns that fit given a minimum column width, automatically adjusting as the container resizes.',
  {
    attributes: [
      ['min-column-width', '160'],
      ['max-columns', '5'],
    ],
    setup: async (demo) => {
      const { s, log } = demo;
      await s.updateComplete;
      slider(demo, 'Width %', 30, 100, 100, (n) => {
        s.style.inlineSize = `${n}%`;
        s.layout();
        log(`${n}% wide: ${s.columnCount} columns`);
      });
    },
    code: "await s.updateComplete;\nslider(demo, 'Width %', 30, 100, 100, (n) => { s.style.inlineSize = `${n}%`; s.layout(); log(`${n}% wide: ${s.columnCount} columns`); });",
  },
);
