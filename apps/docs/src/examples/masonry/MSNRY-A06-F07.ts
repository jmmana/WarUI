import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A06-F07',
  'Animation and motion tokens',
  'motionFromTokens reads duration and easing from --war-masonry-duration and --war-masonry-easing.',
  {
    attributes: [
      ['animated', ''],
      ['motion-from-tokens', ''],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      button('Slow tokens', () => {
        s.applyBrandTokens({ duration: '900ms' });
        log(JSON.stringify(s.inspectTokens()['--war-masonry-duration']));
      });
      button('Fast tokens', () => {
        s.applyBrandTokens({ duration: '120ms' });
        log('120ms');
      });
    },
    code: "await s.updateComplete;\ns.layout();\nbutton('Slow tokens', () => { s.applyBrandTokens({ duration: '900ms' }); log(JSON.stringify(s.inspectTokens()['--war-masonry-duration'])); });\nbutton('Fast tokens', () => { s.applyBrandTokens({ duration: '120ms' }); log('120ms'); });",
  },
);
