import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A04-F01',
  'Layout reflow animation',
  'When the packing algorithm moves items to new positions, those items animate from their previous coordinates to the new ones instead of jumping.',
  {
    attributes: [
      ['animated', ''],
      ['animation-duration', '500'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      for (const n of [2, 3, 4])
        button(`${n} columns`, () => {
          s.columns = n;
          s.layout();
        });
      button('Animation off', () => {
        s.animated = false;
        log('animated = false: items jump');
      });
      button('Animation on', () => {
        s.animated = true;
      });
    },
    code: "await s.updateComplete;\ns.layout();\nfor (const n of [2, 3, 4]) button(`${n} columns`, () => { s.columns = n; s.layout(); });\nbutton('Animation off', () => { s.animated = false; log('animated = false: items jump'); });\nbutton('Animation on', () => { s.animated = true; });",
  },
);
