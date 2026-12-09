import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A04-F03',
  'Staggered animation timing',
  'When multiple items animate together, their start times can be staggered by a fixed delay or by their visual order, producing a cascading effect.',
  {
    attributes: [
      ['animated', ''],
      ['animation-duration', '400'],
      ['stagger', '60'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      for (const from of ['start', 'center', 'end'] as const)
        button(`Stagger from ${from}`, () => {
          s.staggerFrom = from;
          s.columns = s.columns === 3 ? 2 : 3;
          s.layout();
          log(`stagger 60ms from ${from}`);
        });
    },
    code: "await s.updateComplete;\ns.layout();\nfor (const from of ['start', 'center', 'end'] as const) button(`Stagger from ${from}`, () => { s.staggerFrom = from; s.columns = s.columns === 3 ? 2 : 3; s.layout(); log(`stagger 60ms from ${from}`); });",
  },
);
