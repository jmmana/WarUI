import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A03-F08',
  "Speaker badges and filter",
  "Shows who speaks and filters the transcript by speaker.",
  {
    props: { showTranscript: true, showSpeakers: true, cues: [{ start: 0, end: 5, text: 'Hi', speaker: 'Ana' }, { start: 5, end: 9, text: 'Hello', speaker: 'Luis' }, { start: 9, end: 12, text: 'Bye', speaker: 'Ana' }] },
    run: async ({ s, u }) => {
      s.setSpeakerFilter('Ana');
      await u();
    },
    code: "\ns.setSpeakerFilter('Ana');\nawait u();\n",
  },
);
