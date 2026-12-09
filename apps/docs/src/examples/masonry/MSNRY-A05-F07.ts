import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A05-F07',
  'Touch target size compliance',
  'Interactive elements inside items and any built-in controls meet minimum touch-target size recommendations, even when the masonry is dense.',
  {
    attributes: [['touch-targets', 'large']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      const g = s.getItemGeometry(6)!;
      log(
        `smallest card: ${Math.round(g.width)} x ${Math.round(g.height)} px, at least 44 x 44`,
      );
      button('Normal targets', () => {
        s.touchTargets = 'auto';
        s.layout();
      });
    },
    code: "await s.updateComplete;\ns.layout();\nconst g = s.getItemGeometry(6)!;\nlog(`smallest card: ${Math.round(g.width)} x ${Math.round(g.height)} px, at least 44 x 44`);\nbutton('Normal targets', () => { s.touchTargets = 'auto'; s.layout(); });",
  },
);
