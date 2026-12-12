import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A03-F12',
  "Media Session lock-screen integration",
  "Title, artwork and hardware media keys control the player.",
  {
    props: {},
    run: async ({ s, u, stubSession }) => {
      const session = stubSession();
      s.trackTitle = 'Episode 1';
      s.artist = 'Ada';
      await u();
      session.handlers.play!();
      await u();
      session.handlers.seekforward!();
      session.handlers.pause!();
      await u();
      session.restore();
    },
    code: "\nconst session = stubSession();\ns.trackTitle = 'Episode 1';\ns.artist = 'Ada';\nawait u();\nsession.handlers.play!();\nawait u();\nsession.handlers.seekforward!();\nsession.handlers.pause!();\nawait u();\nsession.restore();\n",
  },
);
