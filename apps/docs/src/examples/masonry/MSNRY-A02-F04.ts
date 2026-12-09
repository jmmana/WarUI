import { warMasonryExample, summary } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A02-F04',
  'Filtering with animated reflow',
  'Items can be filtered by a predicate; non-matching items are hidden and the remaining items re-pack with a smooth transition.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      const shown = () =>
        log(
          `${s.filter || 'all'}: ${s.getAccessibilitySnapshot().length} items, ${summary(s)}`,
        );
      button('All', () => {
        s.filter = '';
        s.layout();
        shown();
      });
      for (const g of ['news', 'photo', 'video'])
        button(g, () => {
          s.filter = g;
          s.layout();
          shown();
        });
      button('Predicate: odd cards', () => {
        s.filter = '';
        s.filterPredicate = (_e, i) => i % 2 === 0;
        s.layout();
        shown();
      });
    },
    code: "await s.updateComplete;\nconst shown = () => log(`${s.filter || 'all'}: ${s.getAccessibilitySnapshot().length} items, ${summary(s)}`);\nbutton('All', () => { s.filter = ''; s.layout(); shown(); });\nfor (const g of ['news', 'photo', 'video']) button(g, () => { s.filter = g; s.layout(); shown(); });\nbutton('Predicate: odd cards', () => { s.filter = ''; s.filterPredicate = (_e, i) => i % 2 === 0; s.layout(); shown(); });",
  },
);
