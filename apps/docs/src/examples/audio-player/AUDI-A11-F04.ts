import { audioPlayerDemo, audioPlayerFakeContext } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A11-F04',
  "Deterministic lifecycle cleanup",
  "Removing the player releases timers, frames, graph and object URLs.",
  {
    props: { visualizer: 'spectrum', audioContextFactory: () => audioPlayerFakeContext() },
    run: async ({ s, u }) => {
      const original = URL.revokeObjectURL.bind(URL);
      let revoked = 0;
      URL.revokeObjectURL = () => {
        revoked++;
      };
      s.file = new Blob(['x']);
      await u();
      await u();
      await s.play();
      await new Promise((done) => setTimeout(done, 40));
      s.setSleepTimer(5);
      const users = (customElements.get('war-audio-player') as unknown as { sharedContextUsers: () => number }).sharedContextUsers();
      s.remove();
      URL.revokeObjectURL = original;
    },
    code: "const original = URL.revokeObjectURL.bind(URL);\nlet revoked = 0;\nURL.revokeObjectURL = () => {\n  revoked++;\n};\ns.file = new Blob(['x']);\nawait u();\nawait u();\nawait s.play();\nawait new Promise((done) => setTimeout(done, 40));\ns.setSleepTimer(5);\nconst users = (customElements.get('war-audio-player') as unknown as { sharedContextUsers: () => number }).sharedContextUsers();\ns.remove();\nURL.revokeObjectURL = original;",
  },
);
