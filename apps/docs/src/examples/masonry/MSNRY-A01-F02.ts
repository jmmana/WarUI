import { warMasonryExample, summary } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A01-F02',
  'Configurable column count',
  'Exposes a numeric or responsive columns property that determines how many vertical tracks the layout uses. Supports both fixed integer values and simple media-query-driven values.',
  {
    attributes: [['columns', '3']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      for (const n of [1, 2, 3, 4, 5])
        button(`${n} columns`, () => {
          s.columns = n;
          s.layout();
          log(`columns=${n}: ${summary(s)}`);
        });
      s.breakpoints = { 0: 1, 500: 2, 800: 3 };
      button('Use breakpoints 0/500/800', () => {
        s.layout();
        log(`breakpoints: ${summary(s)}`);
      });
    },
    code: "await s.updateComplete;\nfor (const n of [1, 2, 3, 4, 5])\n  button(`${n} columns`, () => { s.columns = n; s.layout(); log(`columns=${n}: ${summary(s)}`); });\ns.breakpoints = { 0: 1, 500: 2, 800: 3 };\nbutton('Use breakpoints 0/500/800', () => { s.layout(); log(`breakpoints: ${summary(s)}`); });",
  },
);
