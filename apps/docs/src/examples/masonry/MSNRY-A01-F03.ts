import { warMasonryExample, summary } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A01-F03',
  'Horizontal and vertical gap control',
  'Independent control of the space between columns (column-gap) and the space between items stacked in the same column (row-gap).',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      button('gap 8', () => {
        s.columnGap = '';
        s.rowGap = '';
        s.gap = 8;
        s.layout();
      });
      button('column-gap 40, row-gap 4', () => {
        s.columnGap = '40';
        s.rowGap = '4';
        s.layout();
        log(summary(s));
      });
      button('reset', () => {
        s.columnGap = '';
        s.rowGap = '';
        s.gap = 16;
        s.layout();
      });
    },
    code: "await s.updateComplete;\nbutton('gap 8', () => { s.columnGap = ''; s.rowGap = ''; s.gap = 8; s.layout(); });\nbutton('column-gap 40, row-gap 4', () => { s.columnGap = '40'; s.rowGap = '4'; s.layout(); log(summary(s)); });\nbutton('reset', () => { s.columnGap = ''; s.rowGap = ''; s.gap = 16; s.layout(); });",
  },
);
