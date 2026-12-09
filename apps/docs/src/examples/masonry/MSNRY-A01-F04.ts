import { warMasonryExample, summary } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A01-F04',
  'Fill direction and packing order',
  'Controls whether items are placed top-to-bottom then left-to-right (or the reverse), and whether the algorithm prefers shortest-column or sequential-column filling.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      button('Shortest column first', () => {
        s.preserveOrder = false;
        s.layout();
        log('packing: shortest column');
      });
      button('Keep order, column by column', () => {
        s.preserveOrder = true;
        s.layout();
        log('packing: round robin, ' + summary(s));
      });
    },
    code: "await s.updateComplete;\nbutton('Shortest column first', () => { s.preserveOrder = false; s.layout(); log('packing: shortest column'); });\nbutton('Keep order, column by column', () => { s.preserveOrder = true; s.layout(); log('packing: round robin, ' + summary(s)); });",
  },
);
