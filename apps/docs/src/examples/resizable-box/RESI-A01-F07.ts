import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A01-F07',
  'Programmatic dimension control (`setSize(width, height)`, `getSize()`)',
  'Exposes imperative `setSize(width, height)` and `getSize()` methods on `WarResizableBox` so parent layouts, preset buttons, or splitters can set dimensions programmatically while enforcing bounds and',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('setSize(400, 260)', () => {
        log(JSON.stringify(s.setSize(400, 260)));
      });
      button('setSize(10, 10) (clamped)', () => {
        log(JSON.stringify(s.setSize(10, 10)));
      });
      button('getSize()', () => log(JSON.stringify(s.getSize())));
    },
    code: "button('setSize(400, 260)', () => { log(JSON.stringify(s.setSize(400, 260))); });\nbutton('setSize(10, 10) (clamped)', () => { log(JSON.stringify(s.setSize(10, 10))); });\nbutton('getSize()', () => log(JSON.stringify(s.getSize())));",
  },
);
