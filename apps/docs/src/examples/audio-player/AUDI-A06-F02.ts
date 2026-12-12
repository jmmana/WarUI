import { audioPlayerDemo, audioPlayerFakeContext } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A06-F02',
  "Custom Web Audio graph hook",
  "Insert your own nodes once the audio graph is ready.",
  {
    props: { audioContextFactory: () => audioPlayerFakeContext() },
    run: async ({ s }) => {
      let ready = 0;
      s.onAudioGraphReady = (graph) => {
        ready++;
      };
      s.disconnectCustomGraph();
    },
    code: "let ready = 0;\ns.onAudioGraphReady = (graph) => {\n  ready++;\n};\ns.disconnectCustomGraph();",
  },
);
