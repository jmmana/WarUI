import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A06-F09',
  'Runtime theme switching without layout thrashing',
  'Changing theme tokens or colour scheme does not force a full re-pack unless the change actually affects measured sizes (for example, gap or min-column-width tokens).',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      button('Switch theme and count layouts', async () => {
        const n = s.layoutCount;
        s.theme = s.theme === 'dark' ? 'light' : 'dark';
        await s.updateComplete;
        await new Promise((r) => setTimeout(r, 50));
        log(`theme ${s.theme}: ${s.layoutCount - n} layouts caused`);
      });
    },
    code: "await s.updateComplete;\ns.layout();\nbutton('Switch theme and count layouts', async () => { const n = s.layoutCount; s.theme = s.theme === 'dark' ? 'light' : 'dark'; await s.updateComplete; await new Promise((r) => setTimeout(r, 50)); log(`theme ${s.theme}: ${s.layoutCount - n} layouts caused`); });",
  },
);
