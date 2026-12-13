import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A04-F09',
  'Scroll-linked item animations',
  'scrollAnimation ties the reveal of each card to its scroll position with CSS scroll timelines.',
  {
    attributes: [['scroll-animation', 'reveal']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      log(`scrollAnimation=${s.scrollAnimation}`);
      button('Rise', () => {
        s.scrollAnimation = 'rise';
        log('rise');
      });
      button('Off', () => {
        s.scrollAnimation = 'none';
        log('off');
      });
    },
    code: "await s.updateComplete;\ns.layout();\nlog(`scrollAnimation=${s.scrollAnimation}`);\nbutton('Rise', () => { s.scrollAnimation = 'rise'; log('rise'); });\nbutton('Off', () => { s.scrollAnimation = 'none'; log('off'); });",
  },
);
