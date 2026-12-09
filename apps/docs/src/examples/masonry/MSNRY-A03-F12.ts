import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A03-F12',
  'High-contrast and forced-colors adaptation',
  'Responds to the forced-colors and prefers-contrast media queries by adjusting borders, gaps and focus indicators so the masonry remains usable in high-contrast modes.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      button('Forced colors on', () => {
        s.forcedColors = 'active';
        log('items use system colors and 2px borders');
      });
      button('Forced colors off', () => {
        s.forcedColors = 'auto';
      });
      button('High contrast theme', () => {
        s.theme = 'high-contrast';
      });
    },
    code: "await s.updateComplete;\nbutton('Forced colors on', () => { s.forcedColors = 'active'; log('items use system colors and 2px borders'); });\nbutton('Forced colors off', () => { s.forcedColors = 'auto'; });\nbutton('High contrast theme', () => { s.theme = 'high-contrast'; });",
  },
);
