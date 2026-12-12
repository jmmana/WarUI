import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A04-F12',
  "Queue search and favourites",
  "Filter the queue and mark tracks as favourite.",
  {
    props: { showTrackFavorites: true, searchablePlaylist: true, playlist: [{ src: '1.mp3', title: 'Canción uno' }, { src: '2.mp3', title: 'Two' }] },
    run: async ({ s, u }) => {
      s.toggleFavorite(1);
      s.setQueueFilter('cancion');
      await u();
      s.setQueueFilter('');
      await u();
    },
    code: "\ns.toggleFavorite(1);\ns.setQueueFilter('cancion');\nawait u();\ns.setQueueFilter('');\nawait u();\n",
  },
);
