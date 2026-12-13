import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A11-F08',
  "Test driver and synthetic media",
  "A driver steps a player through time without real audio.",
  {
    props: {},
    run: async ({ s, u, driver }) => {
      const d = driver();
      d.advance(10);
      d.stall();
      await u();
      d.recover();
      await u();
      await d.press('.play-button');
      d.fail(2);
      await u();
      d.finish();
      await u();
    },
    code: "const d = driver();\nd.advance(10);\nd.stall();\nawait u();\nd.recover();\nawait u();\nawait d.press('.play-button');\nd.fail(2);\nawait u();\nd.finish();\nawait u();",
  },
);
