import { audioPlayerDemo, audioPlayerFakeContext } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A04-F09',
  "Equalizer presets",
  "Flat, voice, bass and podcast presets plus custom bands.",
  {
    props: { eqPreset: 'bass-boost', showEq: true, audioContextFactory: () => audioPlayerFakeContext() },
    run: async ({ s, u }) => {
      const graph = s.getAudioGraph()!;
      s.eqPreset = 'voice-boost';
      await u();
      s.eqBands = [1, 2, 3, 4, 5];
      s.eqPreset = 'custom';
      await u();
    },
    code: "\nconst graph = s.getAudioGraph()!;\ns.eqPreset = 'voice-boost';\nawait u();\ns.eqBands = [1, 2, 3, 4, 5];\ns.eqPreset = 'custom';\nawait u();\n",
  },
);
