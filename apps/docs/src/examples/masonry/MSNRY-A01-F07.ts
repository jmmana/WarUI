import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A01-F07',
  'Forced column and row spans',
  'Individual items can be declared to occupy more than one column (or row in horizontal mode). The packing algorithm respects these spans and still avoids gaps.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      const cards = [...s.children] as HTMLElement[];
      button('Span 2 on card 1', () => {
        cards[0]!.dataset.span = '2';
        s.layout();
        log(`card 1 covers ${s.getItemGeometry(1)!.span} columns`);
      });
      button('Span 3 on card 5', () => {
        cards[4]!.dataset.span = '3';
        s.layout();
        log(`card 5 covers ${s.getItemGeometry(5)!.span} columns`);
      });
      button('Clear spans', () => {
        for (const c of cards) delete c.dataset.span;
        s.layout();
      });
    },
    code: "await s.updateComplete;\nconst cards = [...s.children] as HTMLElement[];\nbutton('Span 2 on card 1', () => { cards[0]!.dataset.span = '2'; s.layout(); log(`card 1 covers ${s.getItemGeometry(1)!.span} columns`); });\nbutton('Span 3 on card 5', () => { cards[4]!.dataset.span = '3'; s.layout(); log(`card 5 covers ${s.getItemGeometry(5)!.span} columns`); });\nbutton('Clear spans', () => { for (const c of cards) delete c.dataset.span; s.layout(); });",
  },
);
