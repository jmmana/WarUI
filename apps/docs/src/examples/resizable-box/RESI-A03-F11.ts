import {
  warResizableBoxExample,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A03-F11',
  'Graceful handling of `null` / `undefined` / empty optional props',
  'Handles `null`, `undefined`, or empty values across optional properties (`width`, `height`, `minWidth`, `maxWidth`, `minHeight`, `maxHeight`, `aspectRatio`, `snapPoints`) cleanly without throwing erro',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('width = null', () => {
        s.width = null;
        log(size(s));
      });
      button('width = undefined', () => {
        (s as { width: unknown }).width = undefined;
        log(size(s));
      });
      button('width = empty string', () => {
        s.width = '';
        log(size(s));
      });
      button('width = "abc"', () => {
        s.width = 'abc';
        log(size(s));
      });
      button('setSize(NaN, NaN)', () => {
        log(JSON.stringify(s.setSize(NaN, NaN)));
      });
    },
    code: "button('width = null', () => { s.width = null; log(size(s)); });\nbutton('width = undefined', () => { (s as { width: unknown }).width = undefined; log(size(s)); });\nbutton('width = empty string', () => { s.width = ''; log(size(s)); });\nbutton('width = \"abc\"', () => { s.width = 'abc'; log(size(s)); });\nbutton('setSize(NaN, NaN)', () => { log(JSON.stringify(s.setSize(NaN, NaN))); });",
  },
);
