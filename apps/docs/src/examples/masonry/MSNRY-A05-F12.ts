import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A05-F12',
  'Reduced-motion and vestibular safety',
  'All motion that could trigger vestibular disorders is disabled or replaced when the user requests reduced motion, and large layout shifts are avoided.',
  {
    attributes: [
      ['animated', ''],
      ['animation-duration', '600'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      button('Motion: reduce', () => {
        s.motion = 'reduce';
        s.columns = s.columns === 3 ? 2 : 3;
        s.layout();
        log('motion=reduce: items move without animation');
      });
      button('Motion: full', () => {
        s.motion = 'full';
        s.columns = s.columns === 3 ? 2 : 3;
        s.layout();
      });
    },
    code: "await s.updateComplete;\ns.layout();\nbutton('Motion: reduce', () => { s.motion = 'reduce'; s.columns = s.columns === 3 ? 2 : 3; s.layout(); log('motion=reduce: items move without animation'); });\nbutton('Motion: full', () => { s.motion = 'full'; s.columns = s.columns === 3 ? 2 : 3; s.layout(); });",
  },
);
