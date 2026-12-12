import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A04-F07',
  "Download button with filename",
  "Downloads the audio with a safe, readable filename.",
  {
    props: { showDownloadButton: true, trackTitle: 'Ep: 1/2' },
    run: async ({ s, click }) => {
      await click('.download-button');
      s.downloadFilename = 'mine.mp3';
      s.download();
    },
    code: "\nawait click('.download-button');\ns.downloadFilename = 'mine.mp3';\ns.download();\n",
  },
);
