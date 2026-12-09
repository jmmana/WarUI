import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A04-F05',
  'Animation interruption and cancellation',
  'A new layout request that arrives while a previous animation is running cancels or smoothly redirects the in-flight animations to the newest target positions.',
  {
    attributes: [
      ['animated', ''],
      ['animation-duration', '2000'],
    ],
    setup: async (demo) => {
      const { s, button } = demo;
      await s.updateComplete;
      s.layout();
      button('Start a slow move', () => {
        s.columns = s.columns === 3 ? 1 : 3;
        s.layout();
      });
      button('cancelAnimations()', () => {
        s.cancelAnimations();
      });
    },
    code: "await s.updateComplete;\ns.layout();\nbutton('Start a slow move', () => { s.columns = s.columns === 3 ? 1 : 3; s.layout(); });\nbutton('cancelAnimations()', () => { s.cancelAnimations(); });",
  },
);
