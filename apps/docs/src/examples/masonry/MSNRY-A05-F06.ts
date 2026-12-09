import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A05-F06',
  'High-contrast and forced-colors focus indicators',
  'Focus indicators remain visible and meet contrast requirements under Windows High Contrast and other forced-colors modes.',
  {
    attributes: [['forced-colors', 'active']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      (s.children[1] as HTMLElement).focus();
      log(
        'forced-colors=active: system colors, 2px borders, Highlight focus ring',
      );
      button('Turn off', () => {
        s.forcedColors = 'auto';
      });
    },
    code: "await s.updateComplete;\n(s.children[1] as HTMLElement).focus();\nlog('forced-colors=active: system colors, 2px borders, Highlight focus ring');\nbutton('Turn off', () => { s.forcedColors = 'auto'; });",
  },
);
