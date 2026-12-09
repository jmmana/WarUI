import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A04-F04',
  'Reduced-motion compliance',
  'Automatically detects the user\u2019s prefers-reduced-motion preference and either disables animations or substitutes a minimal fade, ensuring vestibular comfort.',
  {
    attributes: [
      ['animated', ''],
      ['animation-duration', '500'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      button('Motion: full', () => {
        s.motion = 'full';
        s.columns = s.columns === 3 ? 2 : 3;
        s.layout();
      });
      button('Motion: reduce', () => {
        s.motion = 'reduce';
        s.columns = s.columns === 3 ? 2 : 3;
        s.layout();
        log('no animation was started');
      });
    },
    code: "await s.updateComplete;\ns.layout();\nbutton('Motion: full', () => { s.motion = 'full'; s.columns = s.columns === 3 ? 2 : 3; s.layout(); });\nbutton('Motion: reduce', () => { s.motion = 'reduce'; s.columns = s.columns === 3 ? 2 : 3; s.layout(); log('no animation was started'); });",
  },
);
