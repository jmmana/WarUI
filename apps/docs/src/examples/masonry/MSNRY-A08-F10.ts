import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A08-F10',
  'Server-side rendering and hydration',
  'ssrColumns lays cards out in CSS columns before the element upgrades, then layout takes over without a jump.',
  {
    attributes: [['ssr-columns', '3']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      log(`ssrColumns=${s.ssrColumns}, ready=${s.hasAttribute('data-ready')}`);
      button('Back to pre-upgrade look', () => {
        s.removeAttribute('data-ready');
        log('CSS columns shown');
      });
      button('Hydrate', () => {
        s.layout();
        log('ready');
      });
    },
    code: "await s.updateComplete;\ns.layout();\nlog(`ssrColumns=${s.ssrColumns}, ready=${s.hasAttribute('data-ready')}`);\nbutton('Back to pre-upgrade look', () => { s.removeAttribute('data-ready'); log('CSS columns shown'); });\nbutton('Hydrate', () => { s.layout(); log('ready'); });",
  },
);
