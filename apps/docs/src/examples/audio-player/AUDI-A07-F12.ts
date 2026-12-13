import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A07-F12',
  "Audio description and transcript alternatives",
  "A described track toggle plus a transcript and captions.",
  {
    props: { audioDescriptionSrc: 'ad.mp3', showTranscript: true, showCaptions: true, cues: [{ start: 0, end: 5, text: 'Hello' }] },
    run: async ({ s, F, u, click }) => {
      await click('.ad-button');
      F.tick(1);
      await u();
    },
    code: "await click('.ad-button');\nF.tick(1);\nawait u();",
  },
);
