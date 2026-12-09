import {
  warMasonryExample,
  slider,
  summary,
} from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A03-F13',
  'Zoom and text-spacing resilience',
  'Layout remains intact and readable when the user zooms the page or applies increased text spacing via browser settings or user stylesheets.',
  {
    attributes: [
      ['min-column-width', '140'],
      ['max-columns', '4'],
    ],
    setup: async (demo) => {
      const { s, log } = demo;
      await s.updateComplete;
      slider(demo, 'Text size %', 100, 300, 100, (n) => {
        s.fontScale = n / 100;
        s.lineHeight = 1.6;
        s.layout();
        log(`${n}%: ${s.columnCount} columns, ${summary(s)}`);
      });
    },
    code: "await s.updateComplete;\nslider(demo, 'Text size %', 100, 300, 100, (n) => { s.fontScale = n / 100; s.lineHeight = 1.6; s.layout(); log(`${n}%: ${s.columnCount} columns, ${summary(s)}`); });",
  },
);
