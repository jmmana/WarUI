import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A04-F11',
  'Imperative API',
  'Exposes methods to set columns, move items and read layout, safe before mount. Typed results.',
  {
    attributes: [
      ['reorderable', ''],
      ['resizable-cells', ''],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      button('getLayout()', () =>
        log(JSON.stringify(s.getLayout()).slice(0, 160)),
      );
      button('move(0, 4)', () => {
        s.move(0, 4);
        log(s.getLayout().order.join(','));
      });
      button('resizeCell(3, 6)', () => {
        s.resizeCell('3', 6);
        log(JSON.stringify(s.getLayout().cells[2]));
      });
    },
    code: "await s.updateComplete;\nbutton('getLayout()', () => log(JSON.stringify(s.getLayout()).slice(0, 160)));\nbutton('move(0, 4)', () => { s.move(0, 4); log(s.getLayout().order.join(',')); });\nbutton('resizeCell(3, 6)', () => { s.resizeCell('3', 6); log(JSON.stringify(s.getLayout().cells[2])); });",
  },
);
