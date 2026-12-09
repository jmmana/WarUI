import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A01-F06',
  'Horizontal masonry (row-based packing)',
  'Alternative layout mode that packs variable-width items into horizontal rows, placing each item into the shortest current row. Useful for tag clouds, chip lists, and horizontal galleries.',
  {
    attributes: [
      ['orientation', 'horizontal'],
      ['columns', '3'],
      ['height', '300'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      log(
        'horizontal: rows ' + s.getColumnHeights().map(Math.round).join(' / '),
      );
      button('Vertical', () => {
        s.orientation = 'vertical';
        s.layout();
        log('vertical');
      });
      button('Horizontal', () => {
        s.orientation = 'horizontal';
        s.layout();
        log('horizontal');
      });
    },
    code: "await s.updateComplete;\ns.layout();\nlog('horizontal: rows ' + s.getColumnHeights().map(Math.round).join(' / '));\nbutton('Vertical', () => { s.orientation = 'vertical'; s.layout(); log('vertical'); });\nbutton('Horizontal', () => { s.orientation = 'horizontal'; s.layout(); log('horizontal'); });",
  },
);
