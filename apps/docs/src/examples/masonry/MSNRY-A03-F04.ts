import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A03-F04',
  'Orientation-aware layout',
  'columnsPortrait and columnsLandscape choose the column count from the device orientation.',
  {
    attributes: [
      ['columns-portrait', '2'],
      ['columns-landscape', '4'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      log(`columns now ${s.columnCount}`);
      button('Portrait 1', () => {
        s.columnsPortrait = 1;
        s.layout();
        log(`columns ${s.columnCount}`);
      });
      button('Landscape 5', () => {
        s.columnsLandscape = 5;
        s.layout();
        log(`columns ${s.columnCount}`);
      });
    },
    code: "await s.updateComplete;\ns.layout();\nlog(`columns now ${s.columnCount}`);\nbutton('Portrait 1', () => { s.columnsPortrait = 1; s.layout(); log(`columns ${s.columnCount}`); });\nbutton('Landscape 5', () => { s.columnsLandscape = 5; s.layout(); log(`columns ${s.columnCount}`); });",
  },
);
