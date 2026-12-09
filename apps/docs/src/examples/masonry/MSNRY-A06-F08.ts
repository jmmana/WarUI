import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A06-F08',
  'High-contrast theme variant',
  'A dedicated high-contrast token set that increases borders, removes low-contrast shadows and ensures focus indicators meet stricter contrast ratios.',
  {
    attributes: [['theme', 'high-contrast']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      log('theme=high-contrast');
      button('Back to auto', () => {
        s.theme = 'auto';
      });
      button('High contrast', () => {
        s.theme = 'high-contrast';
      });
    },
    code: "await s.updateComplete;\nlog('theme=high-contrast');\nbutton('Back to auto', () => { s.theme = 'auto'; });\nbutton('High contrast', () => { s.theme = 'high-contrast'; });",
  },
);
