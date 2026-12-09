import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A02-F02',
  'Incremental append and prepend',
  'Methods that efficiently add items only at the beginning or end of the collection and perform a partial re-pack instead of a full layout from scratch.',
  {
    setup: async (demo) => {
      const { s, button } = demo;
      await s.updateComplete;
      s.replaceChildren();
      s.items = [
        { id: 1, title: 'One', height: 90 },
        { id: 2, title: 'Two', height: 120 },
      ];
      let next = 3;
      const batch = (n: number) =>
        Array.from({ length: n }, () => ({
          id: next,
          title: `Item ${next++}`,
          height: 60 + ((next * 41) % 90),
        }));
      button('Load more (append)', () => s.appendItems(batch(3)));
      button('Prepend', () => s.prependItems(batch(2)));
      button('Clear', () => {
        s.items = [];
      });
    },
    code: "await s.updateComplete;\ns.replaceChildren();\ns.items = [{ id: 1, title: 'One', height: 90 }, { id: 2, title: 'Two', height: 120 }];\nlet next = 3;\nconst batch = (n: number) => Array.from({ length: n }, () => ({ id: next, title: `Item ${next++}`, height: 60 + (next * 41) % 90 }));\nbutton('Load more (append)', () => s.appendItems(batch(3)));\nbutton('Prepend', () => s.prependItems(batch(2)));\nbutton('Clear', () => { s.items = []; });",
  },
);
