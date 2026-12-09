import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A02-F07',
  'Batch updates with single reflow',
  'Multiple add/remove/update operations can be performed inside a transaction; the layout runs only once at the end of the batch, avoiding intermediate flashes.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      const before = () => s.layoutCount;
      button('Five changes, five layouts', () => {
        const n = before();
        for (let i = 1; i <= 5; i++) {
          (s.children[i] as HTMLElement).style.minBlockSize =
            `${60 + i * 20}px`;
          s.layout();
        }
        log(`layouts used: ${s.layoutCount - n}`);
      });
      button('Five changes in batch()', () => {
        const n = before();
        s.batch(() => {
          for (let i = 1; i <= 5; i++) {
            (s.children[i] as HTMLElement).style.minBlockSize =
              `${50 + i * 10}px`;
            s.layout();
          }
        });
        log(`layouts used: ${s.layoutCount - n}`);
      });
    },
    code: "await s.updateComplete;\ns.layout();\nconst before = () => s.layoutCount;\nbutton('Five changes, five layouts', () => { const n = before(); for (let i = 1; i <= 5; i++) { (s.children[i] as HTMLElement).style.minBlockSize = `${60 + i * 20}px`; s.layout(); } log(`layouts used: ${s.layoutCount - n}`); });\nbutton('Five changes in batch()', () => { const n = before(); s.batch(() => { for (let i = 1; i <= 5; i++) { (s.children[i] as HTMLElement).style.minBlockSize = `${50 + i * 10}px`; s.layout(); } }); log(`layouts used: ${s.layoutCount - n}`); });",
  },
);
