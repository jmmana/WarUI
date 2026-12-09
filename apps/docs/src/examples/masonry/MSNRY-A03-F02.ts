import { warMasonryExample, slider } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A03-F02',
  'Container query support',
  'Layout decisions can be driven by the size of the masonry\u2019s own container rather than the viewport, enabling true component-level responsiveness inside sidebars or split views.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.breakpoints = { 0: 1, 450: 2, 800: 3 };
      slider(demo, 'Container %', 25, 100, 100, (n) => {
        s.style.inlineSize = `${n}%`;
        s.layout();
        log(
          `container: ${s.columnCount} columns while the window stays ${innerWidth}px`,
        );
      });
      button('Use the viewport instead', () => {
        s.breakpointSource = 'viewport';
        s.layout();
        log(`viewport ${innerWidth}px: ${s.columnCount} columns`);
      });
      button('Use the container', () => {
        s.breakpointSource = 'container';
        s.layout();
        log(`container: ${s.columnCount} columns`);
      });
    },
    code: "await s.updateComplete;\ns.breakpoints = { 0: 1, 450: 2, 800: 3 };\nslider(demo, 'Container %', 25, 100, 100, (n) => { s.style.inlineSize = `${n}%`; s.layout(); log(`container: ${s.columnCount} columns while the window stays ${innerWidth}px`); });\nbutton('Use the viewport instead', () => { s.breakpointSource = 'viewport'; s.layout(); log(`viewport ${innerWidth}px: ${s.columnCount} columns`); });\nbutton('Use the container', () => { s.breakpointSource = 'container'; s.layout(); log(`container: ${s.columnCount} columns`); });",
  },
);
