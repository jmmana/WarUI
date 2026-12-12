import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A03-F01',
  "Chapter markers on the timeline",
  "Chapters appear as ticks and the active one follows playback.",
  {
    props: { chapters: [{ title: 'Intro', startTime: 0, endTime: 30 }, { title: 'Main', startTime: 30 }] },
    run: async ({ s, F, u }) => {
      F.tick(40);
      await u();
      s.showChapterTicks = false;
      await u();
    },
    code: "\nF.tick(40);\nawait u();\ns.showChapterTicks = false;\nawait u();\n",
  },
);
