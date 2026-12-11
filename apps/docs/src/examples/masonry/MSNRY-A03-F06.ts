import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A03-F06',
  'Content prioritisation on narrow screens',
  'Below collapseBelow only items with priority 1 stay; others hide until there is room.',
  {
    attributes: [['collapse-below', '4000']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      s.querySelectorAll('article').forEach((card, i) => {
        card.dataset.priority = i % 3 === 0 ? '1' : '2';
      });
      s.layout();
      log(`${s.asText().length} items shown`);
      button('Show all', () => {
        s.overflowMode = 'show';
        s.collapseBelow = 0;
        s.layout();
        log(`${s.asText().length} items shown`);
      });
    },
    code: "await s.updateComplete;\ns.layout();\ns.querySelectorAll('article').forEach((card, i) => { card.dataset.priority = i % 3 === 0 ? '1' : '2'; });\ns.layout();\nlog(`${s.asText().length} items shown`);\nbutton('Show all', () => { s.overflowMode = 'show'; s.collapseBelow = 0; s.layout(); log(`${s.asText().length} items shown`); });",
  },
);
