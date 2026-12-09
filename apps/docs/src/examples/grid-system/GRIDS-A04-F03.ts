import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A04-F03',
  'Resize cells by dragging',
  'Lets users resize spans by dragging edges, snapping to tracks. Limits are configurable.',
  {
    attributes: [
      ['resizable-cells', ''],
      ['show-keymap', ''],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      (s.children[0] as HTMLElement).tabIndex = 0;
      button('Cell 1 to 6 columns', () => {
        s.resizeCell('1', 6);
        log(JSON.stringify(s.getLayout().cells[0]));
      });
      button('Cell 1 to 2 rows', () => {
        s.resizeCell('1', 6, 2);
        log(JSON.stringify(s.getLayout().cells[0]));
      });
      log('Drag the right edge of a cell, or focus it and press Shift+Arrow.');
    },
    code: "await s.updateComplete;\n(s.children[0] as HTMLElement).tabIndex = 0;\nbutton('Cell 1 to 6 columns', () => { s.resizeCell('1', 6); log(JSON.stringify(s.getLayout().cells[0])); });\nbutton('Cell 1 to 2 rows', () => { s.resizeCell('1', 6, 2); log(JSON.stringify(s.getLayout().cells[0])); });\nlog('Drag the right edge of a cell, or focus it and press Shift+Arrow.');",
  },
);
