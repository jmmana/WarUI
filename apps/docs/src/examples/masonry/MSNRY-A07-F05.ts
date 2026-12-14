import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A07-F05',
  'Writing-mode support',
  'Vertical writing modes make the masonry flow along the horizontal axis.',
  {
    attributes: [
      ['writing-mode', 'vertical-rl'],
      ['height', '260'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      log(`writingMode=${s.writingMode}`);
      button('Horizontal', () => {
        s.writingMode = 'horizontal-tb';
        s.layout();
        log('horizontal-tb');
      });
      button('Vertical', () => {
        s.writingMode = 'vertical-rl';
        s.layout();
        log('vertical-rl');
      });
    },
    code: "await s.updateComplete;\ns.layout();\nlog(`writingMode=${s.writingMode}`);\nbutton('Horizontal', () => { s.writingMode = 'horizontal-tb'; s.layout(); log('horizontal-tb'); });\nbutton('Vertical', () => { s.writingMode = 'vertical-rl'; s.layout(); log('vertical-rl'); });",
  },
);
