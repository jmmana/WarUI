import { warMasonryExample, slider } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A03-F01',
  'Breakpoint-driven column counts',
  'Column count (and other layout properties) can be defined per breakpoint so the layout automatically switches when the viewport or container crosses the thresholds.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      await s.updateComplete;
      s.breakpoints = { 0: 1, 400: 2, 700: 3, 1000: 4 };
      slider(demo, 'Width %', 20, 100, 100, (n) => {
        s.style.inlineSize = `${n}%`;
        s.layout();
        log(`${n}% = ${s.columnCount} columns`);
      });
      s.layout();
    },
    code: "await s.updateComplete;\ns.breakpoints = { 0: 1, 400: 2, 700: 3, 1000: 4 };\nslider(demo, 'Width %', 20, 100, 100, (n) => { s.style.inlineSize = `${n}%`; s.layout(); log(`${n}% = ${s.columnCount} columns`); });\ns.layout();",
  },
);
