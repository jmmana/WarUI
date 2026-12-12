import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A11-F10',
  "Strict CSP compliance",
  "No inline style attributes, scripts or event-handler attributes in the markup.",
  {
    props: { artwork: 'c.jpg', showSkipButtons: true, showTranscript: true, cues: [{ start: 0, end: 5, text: 'Hi' }] },
    run: async ({ s }) => {
      const root = s.shadowRoot!;
    },
    code: "const root = s.shadowRoot!;",
  },
);
