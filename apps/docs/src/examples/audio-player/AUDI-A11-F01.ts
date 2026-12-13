import { audioPlayerDemo, audioPlayerFakeContext } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A11-F01',
  "Zero idle CPU and battery use",
  "Drawing stops when the player is off-screen, the tab is hidden or paused.",
  {
    props: { visualizer: 'spectrum', audioContextFactory: () => audioPlayerFakeContext() },
    run: async ({ s, u }) => {
      await s.play();
      s.setVisible(false);
      s.setVisible(true);
      Object.defineProperty(document, 'hidden', { value: true, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
      Reflect.deleteProperty(document, 'hidden');
      document.dispatchEvent(new Event('visibilitychange'));
      s.pause();
      await u();
    },
    code: "await s.play();\ns.setVisible(false);\ns.setVisible(true);\nObject.defineProperty(document, 'hidden', { value: true, configurable: true });\ndocument.dispatchEvent(new Event('visibilitychange'));\nReflect.deleteProperty(document, 'hidden');\ndocument.dispatchEvent(new Event('visibilitychange'));\ns.pause();\nawait u();",
  },
);
