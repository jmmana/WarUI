import { warMasonryExample, summary } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A01-F13',
  'Layout invalidation and forced reflow',
  'Public method that forces a complete re-measurement and re-packing of all items, useful after external style or content changes that the component cannot observe automatically.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      button('layout()', () => {
        s.layout();
        log(`layouts: ${s.layoutCount}`);
      });
      button('Grow card 2, then invalidate()', () => {
        (s.children[1] as HTMLElement).style.minBlockSize = '260px';
        s.invalidate();
        log(`layouts: ${s.layoutCount}, ${summary(s)}`);
      });
    },
    code: "await s.updateComplete;\nbutton('layout()', () => { s.layout(); log(`layouts: ${s.layoutCount}`); });\nbutton('Grow card 2, then invalidate()', () => { (s.children[1] as HTMLElement).style.minBlockSize = '260px'; s.invalidate(); log(`layouts: ${s.layoutCount}, ${summary(s)}`); });",
  },
);
