import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A06-F03',
  'High-contrast theme',
  'Includes a dedicated high-contrast theme with strong borders, thick focus rings and pattern or symbol cues, independent of the system mode, so apps can offer it as a setting. It meets enhanced ratios.',
  {
    attributes: [['theme', 'high-contrast']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('High contrast', () => {
        s.theme = 'high-contrast';
        log('resolved ' + s.resolvedTheme);
      });
      button('Back to auto', () => {
        s.theme = 'auto';
      });
    },
    code: "button('High contrast', () => { s.theme = 'high-contrast'; log('resolved ' + s.resolvedTheme); });\nbutton('Back to auto', () => { s.theme = 'auto'; });",
  },
);
