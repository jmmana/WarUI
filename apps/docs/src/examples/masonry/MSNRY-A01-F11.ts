import { warMasonryExample, summary } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A01-F11',
  'Balanced column heights preference',
  'When multiple columns have the same current height, the algorithm can prefer the leftmost, rightmost, or a balanced distribution to avoid visual left-heaviness.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      button('Strict shortest (tolerance 0)', () => {
        s.tolerance = 0;
        s.layout();
        log(summary(s));
      });
      button('Prefer left (tolerance 60)', () => {
        s.tolerance = 60;
        s.layout();
        log(summary(s));
      });
    },
    code: "await s.updateComplete;\ns.layout();\nbutton('Strict shortest (tolerance 0)', () => { s.tolerance = 0; s.layout(); log(summary(s)); });\nbutton('Prefer left (tolerance 60)', () => { s.tolerance = 60; s.layout(); log(summary(s)); });",
  },
);
