import {
  warMasonryExample,
  slider,
  summary,
} from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A01-F01',
  'Variable-height multi-column packing',
  'Packs items of arbitrary heights into a fixed number of columns so that no empty vertical gaps remain between items.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      await s.updateComplete;
      const report = () => log(summary(s));
      slider(demo, 'Columns', 1, 6, 3, (n) => {
        s.columns = n;
        s.layout();
        report();
      });
      slider(demo, 'Gap', 0, 40, 16, (n) => {
        s.gap = n;
        s.layout();
        report();
      });
      report();
    },
    code: "await s.updateComplete;\nconst report = () => log(summary(s));\nslider(demo, 'Columns', 1, 6, 3, (n) => { s.columns = n; s.layout(); report(); });\nslider(demo, 'Gap', 0, 40, 16, (n) => { s.gap = n; s.layout(); report(); });\nreport();",
  },
);
