import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A04-F05',
  "HLS and live radio streams",
  "Live position, jump to live and stream loader hook.",
  {
    props: { src: 'live.m3u8', isLive: true, liveEdgeTolerance: 5 },
    run: async ({ s, F, u }) => {
      const seen: string[] = [];
      s.streamLoader = (src) => {
        seen.push(src);
        return () => void seen.push('disposed');
      };
      s.src = 'live2.m3u8';
      await u();
      await u();
      s.src = 'live3.m3u8';
      await u();
      await u();
      F.tick(10);
      await u();
      s.jumpToLive();
      await u();
      s.reportStreamQuality('720p');
    },
    code: "\nconst seen: string[] = [];\ns.streamLoader = (src) => {\n  seen.push(src);\n  return () => void seen.push('disposed');\n};\ns.src = 'live2.m3u8';\nawait u();\nawait u();\ns.src = 'live3.m3u8';\nawait u();\nawait u();\nF.tick(10);\nawait u();\ns.jumpToLive();\nawait u();\ns.reportStreamQuality('720p');\n",
  },
);
