import {
  warResizableBoxExample,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A09-F04',
  'Fault-tolerant handling of invalid, missing, or extreme prop/bounds values',
  'Handles malformed or extreme inputs safely without throwing: `minWidth > maxWidth` (resolves safely without contradictory lockup), negative or non-numeric dimension strings, unknown `handles` / `varia',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const [w, h] of [
        [-50, -50],
        ['abc', null],
        [NaN, 'xyz'],
        [1e9, 1e9],
      ] as const)
        button(`${String(w)} x ${String(h)}`, () => {
          try {
            s.width = w as string;
            s.height = h as string;
            log('ok ' + size(s));
          } catch (e) {
            log('threw ' + String(e));
          }
        });
      button('min > max', () => {
        s.minWidth = 500;
        s.maxWidth = 100;
        log('size ' + size(s));
      });
    },
    code: "for (const [w, h] of [[-50, -50], ['abc', null], [NaN, 'xyz'], [1e9, 1e9]] as const) button(`${String(w)} x ${String(h)}`, () => { try { s.width = w as string; s.height = h as string; log('ok ' + size(s)); } catch (e) { log('threw ' + String(e)); } });\nbutton('min > max', () => { s.minWidth = 500; s.maxWidth = 100; log('size ' + size(s)); });",
  },
);
