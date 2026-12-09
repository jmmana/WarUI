import {
  warResizableBoxExample,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A02-F03',
  'Flexible CSS units (`px`, `%`, `rem`, `em`, `auto`) for `width` & `height`',
  'Accepts standard CSS dimension strings (`"360px"`, `"50%"`, `"24rem"`, `"auto"`) for `width`, `height`, `minWidth`, `maxWidth`, `minHeight`, and `maxHeight` so developers can express dimensions in the',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const [w, h] of [
        ['300px', '12rem'],
        ['20em', '40%'],
        ['50%', '15rem'],
        ['30vw', '20vh'],
      ] as const)
        button(`${w} x ${h}`, () => {
          s.setSize(w, h);
          log(`${w} x ${h} = ${size(s)}`);
        });
    },
    code: "for (const [w, h] of [['300px', '12rem'], ['20em', '40%'], ['50%', '15rem'], ['30vw', '20vh']] as const) button(`${w} x ${h}`, () => { s.setSize(w, h); log(`${w} x ${h} = ${size(s)}`); });",
  },
);
