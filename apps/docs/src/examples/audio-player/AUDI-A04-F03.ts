import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A04-F03',
  "Queue reordering by drag or keyboard",
  "Move or remove tracks; the playing track is kept.",
  {
    props: { reorderableQueue: true, playlist: [{ src: '1.mp3', title: 'One' }, { src: '2.mp3', title: 'Two' }, { src: '3.mp3', title: 'Three' }] },
    run: async ({ s, u, qa }) => {
      s.moveTrack(0, 2);
      await u();
      const second = qa('.queue li')[1]!;
      second.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', altKey: true, bubbles: true }));
      await u();
      s.removeTrack(0);
    },
    code: "\ns.moveTrack(0, 2);\nawait u();\nconst second = qa('.queue li')[1]!;\nsecond.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', altKey: true, bubbles: true }));\nawait u();\ns.removeTrack(0);\n",
  },
);
