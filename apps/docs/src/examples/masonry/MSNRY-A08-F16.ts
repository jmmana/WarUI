import { warMasonryExample } from '../../lib/masonry-example.js';
import { masonryFallbackCss } from '@warlockcode/warui';

export default warMasonryExample(
  'MSNRY-A08-F16',
  'Progressive enhancement and no-JS fallback',
  'masonryFallbackCss gives a single readable column for markup that has not been upgraded.',
  {
    attributes: [['no-js-fallback', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      log(masonryFallbackCss);
      button('Show fallback', () => {
        s.removeAttribute('data-ready');
        log('fallback column');
      });
      button('Upgrade', () => {
        s.layout();
        log('layout active');
      });
    },
    code: "await s.updateComplete;\ns.layout();\nlog(masonryFallbackCss);\nbutton('Show fallback', () => { s.removeAttribute('data-ready'); log('fallback column'); });\nbutton('Upgrade', () => { s.layout(); log('layout active'); });",
  },
);
