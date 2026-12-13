import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A09-F08',
  "Accent-insensitive normalized search",
  "Search ignores accents and Unicode forms in transcripts and queues.",
  {
    props: {},
    run: async ({ s }) => {
      s.cues = [{ start: 0, end: 5, text: 'Cafe\u0301 con leche' }];
      s.accentInsensitiveSearch = false;
      s.accentInsensitiveSearch = true;
      s.playlist = [{ src: '1.mp3', title: 'Canción' }, { src: '2.mp3', title: 'Two' }];
      s.setQueueFilter('cancion');
    },
    code: "s.cues = [{ start: 0, end: 5, text: 'Cafe\\u0301 con leche' }];\ns.accentInsensitiveSearch = false;\ns.accentInsensitiveSearch = true;\ns.playlist = [{ src: '1.mp3', title: 'Canci\u00f3n' }, { src: '2.mp3', title: 'Two' }];\ns.setQueueFilter('cancion');",
  },
);
