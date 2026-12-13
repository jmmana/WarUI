import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A04-F15',
  'CSS view-transition integration',
  'viewTransition wraps layout changes in a browser view transition and names every card for it.',
  {
    attributes: [
      ['view-transition', ''],
      ['view-transition-name', 'card'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      button('Change columns', () => {
        s.columns = s.columns === 3 ? 2 : 3;
        s.layout();
        log('transition requested');
      });
      log(`supported ${typeof document.startViewTransition === 'function'}`);
    },
    code: "await s.updateComplete;\ns.layout();\nbutton('Change columns', () => { s.columns = s.columns === 3 ? 2 : 3; s.layout(); log('transition requested'); });\nlog(`supported ${typeof document.startViewTransition === 'function'}`);",
  },
);
