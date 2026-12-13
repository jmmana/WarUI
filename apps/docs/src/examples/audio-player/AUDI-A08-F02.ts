import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A08-F02',
  "Automatic light and dark themes",
  "Follows the page theme or the theme property.",
  {
    props: { theme: 'dark' },
    run: async ({ s, u }) => {
      s.theme = 'light';
      await u();
      s.theme = 'high-contrast';
      await u();
    },
    code: "s.theme = 'light';\nawait u();\ns.theme = 'high-contrast';\nawait u();",
  },
);
