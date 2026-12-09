import { warMasonryExample, slider } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A01-F12',
  'Minimum and maximum column width constraints',
  'When using auto-fit, additional min and max width clamps can be applied to the computed column width so that columns never become too narrow or too wide.',
  {
    attributes: [
      ['min-column-width', '120'],
      ['max-column-width', '260'],
    ],
    setup: async (demo) => {
      const { s, log } = demo;
      await s.updateComplete;
      slider(demo, 'Width %', 30, 100, 100, (n) => {
        s.style.inlineSize = `${n}%`;
        s.layout();
        log(`${n}%: ${s.columnCount} columns`);
      });
    },
    code: "await s.updateComplete;\nslider(demo, 'Width %', 30, 100, 100, (n) => { s.style.inlineSize = `${n}%`; s.layout(); log(`${n}%: ${s.columnCount} columns`); });",
  },
);
