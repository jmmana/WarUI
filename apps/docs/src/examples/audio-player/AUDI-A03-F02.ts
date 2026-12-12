import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A03-F02',
  "Chapter list and next or previous navigation",
  "A popover lists chapters; buttons jump between them.",
  {
    props: { showChapterList: true, chapters: [{ title: 'Intro', startTime: 0 }, { title: 'Main', startTime: 30 }, { title: 'End', startTime: 70 }] },
    run: async ({ s, u, qa, click }) => {
      await click('.chapters-button');
      qa('.menu button')[2]!.click();
      await u();
      s.prevChapter();
      s.nextChapter();
      s.goToChapter(0);
    },
    code: "\nawait click('.chapters-button');\nqa('.menu button')[2]!.click();\nawait u();\ns.prevChapter();\ns.nextChapter();\ns.goToChapter(0);\n",
  },
);
