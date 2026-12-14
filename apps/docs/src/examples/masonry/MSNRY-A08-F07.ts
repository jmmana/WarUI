import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A08-F07',
  'Incremental and priority-based rendering',
  'renderBudget realises only a few items per frame so large lists stay responsive.',
  {
    attributes: [
      ['virtual', ''],
      ['render-budget', '4'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      s.items = Array.from({ length: 200 }, (_, i) => ({
        id: 2000 + i,
        title: `Item ${i}`,
        height: 80,
      }));
      await s.updateComplete;
      s.layout();
      button('Report window', () => log(JSON.stringify(s.renderWindow)));
    },
    code: "await s.updateComplete;\ns.layout();\ns.items = Array.from({ length: 200 }, (_, i) => ({ id: 2000 + i, title: `Item ${i}`, height: 80 }));\nawait s.updateComplete;\ns.layout();\nbutton('Report window', () => log(JSON.stringify(s.renderWindow)));",
  },
);
