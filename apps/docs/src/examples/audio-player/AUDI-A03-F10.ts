import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A03-F10',
  "Transcript export and copy",
  "Exports TXT, VTT, SRT or JSON and copies the text.",
  {
    props: { cues: [{ start: 0, end: 5, text: 'Hello' }, { start: 5, end: 10, text: 'World' }] },
    run: async ({ s }) => {
      let copied = '';
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: (text: string) => Promise.resolve(void (copied = text)) },
        configurable: true,
      });
    },
    code: "\nlet copied = '';\nObject.defineProperty(navigator, 'clipboard', {\n  value: { writeText: (text: string) => Promise.resolve(void (copied = text)) },\n  configurable: true,\n});\n",
  },
);
