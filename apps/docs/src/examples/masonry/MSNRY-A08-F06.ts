import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A08-F06',
  'Virtualisation for large item counts',
  'virtual, overscan and estimateSize keep only the items near the viewport realised.',
  {
    attributes: [
      ['virtual', ''],
      ['overscan', '100'],
      ['estimate-size', '110'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      s.items = Array.from({ length: 300 }, (_, i) => ({
        id: 1000 + i,
        title: `Item ${i}`,
        height: 60 + (i % 5) * 20,
      }));
      await s.updateComplete;
      s.layout();
      button('Report window', () => log(JSON.stringify(s.renderWindow)));
    },
    code: "await s.updateComplete;\ns.layout();\ns.items = Array.from({ length: 300 }, (_, i) => ({ id: 1000 + i, title: `Item ${i}`, height: 60 + (i % 5) * 20 }));\nawait s.updateComplete;\ns.layout();\nbutton('Report window', () => log(JSON.stringify(s.renderWindow)));",
  },
);
