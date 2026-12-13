import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A06-F09',
  "Fade in and fade out",
  "Fades the volume when playback starts or pauses.",
  {
    props: { fadeDuration: 1 },
    run: async ({ s, F, u }) => {
      const seen: number[] = [];
      F.media.addEventListener('volumechange', () => seen.push(F.media.volume));
      await s.play();
      s.pause();
      await u();
    },
    code: "const seen: number[] = [];\nF.media.addEventListener('volumechange', () => seen.push(F.media.volume));\nawait s.play();\ns.pause();\nawait u();",
  },
);
