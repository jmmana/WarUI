import { audioPlayerDemo, audioPlayerFakeContext } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A11-F05',
  "Shared AudioContext",
  "Players share one AudioContext and release it with the last one.",
  {
    props: { audioContextFactory: undefined },
    run: async ({ s, make }) => {
      let created = 0;
      const factory = () => {
        created++;
        return audioPlayerFakeContext();
      };
      const second = await make({});
      s.audioContextFactory = factory;
      second.s.audioContextFactory = factory;
      s.getAudioGraph();
      second.s.getAudioGraph();
      const Player = customElements.get('war-audio-player') as unknown as { sharedContextUsers: () => number };
      s.remove();
      second.s.remove();
    },
    code: "let created = 0;\nconst factory = () => {\n  created++;\n  return audioPlayerFakeContext();\n};\nconst second = await make({});\ns.audioContextFactory = factory;\nsecond.s.audioContextFactory = factory;\ns.getAudioGraph();\nsecond.s.getAudioGraph();\nconst Player = customElements.get('war-audio-player') as unknown as { sharedContextUsers: () => number };\ns.remove();\nsecond.s.remove();",
  },
);
