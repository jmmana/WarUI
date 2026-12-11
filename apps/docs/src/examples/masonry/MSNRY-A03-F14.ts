import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A03-F14',
  'Multi-monitor and window-management awareness',
  'snapToPixels aligns cards to device pixels and devicePixelRatio updates when the window moves to another screen.',
  {
    attributes: [['snap-to-pixels', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      log(`devicePixelRatio ${s.devicePixelRatio}`);
      button('Report first card', () =>
        log(JSON.stringify(s.getItemGeometry(1))),
      );
    },
    code: "await s.updateComplete;\ns.layout();\nlog(`devicePixelRatio ${s.devicePixelRatio}`);\nbutton('Report first card', () => log(JSON.stringify(s.getItemGeometry(1))));",
  },
);
