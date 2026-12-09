import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A01-F08',
  'Explicit item placement',
  'Allows an item to be pinned to a specific column index or absolute start position, after which the free packing algorithm continues around it.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      button('Card 1 in column 3', () => {
        s.placeItem(1, 2);
        log(`card 1 column ${s.getItemGeometry(1)!.column + 1}`);
      });
      button('Card 2 first (order -1)', () => {
        (s.children[1] as HTMLElement).dataset.order = '-1';
        s.layout();
        log('card 2 packs first');
      });
      button('Reset', () => {
        for (const c of s.children) {
          delete (c as HTMLElement).dataset.column;
          delete (c as HTMLElement).dataset.order;
        }
        s.layout();
      });
    },
    code: "await s.updateComplete;\nbutton('Card 1 in column 3', () => { s.placeItem(1, 2); log(`card 1 column ${s.getItemGeometry(1)!.column + 1}`); });\nbutton('Card 2 first (order -1)', () => { (s.children[1] as HTMLElement).dataset.order = '-1'; s.layout(); log('card 2 packs first'); });\nbutton('Reset', () => { for (const c of s.children) { delete (c as HTMLElement).dataset.column; delete (c as HTMLElement).dataset.order; } s.layout(); });",
  },
);
