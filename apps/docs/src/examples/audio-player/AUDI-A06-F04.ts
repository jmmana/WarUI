import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A06-F04',
  "Audio output device selector",
  "Choose the speaker or headphones with setSinkId.",
  {
    props: { showOutputDeviceSelector: true },
    run: async ({ s, F }) => {
      let chosen = '';
      (F.media as unknown as { setSinkId: (id: string) => Promise<void> }).setSinkId = (id) => {
        chosen = id;
        return Promise.resolve();
      };
      await s.setSinkId('headphones');
    },
    code: "let chosen = '';\n(F.media as unknown as { setSinkId: (id: string) => Promise<void> }).setSinkId = (id) => {\n  chosen = id;\n  return Promise.resolve();\n};\nawait s.setSinkId('headphones');",
  },
);
