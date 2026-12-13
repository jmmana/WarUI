import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A07-F11',
  "Popover focus management",
  "Escape closes a popover and returns focus to its button.",
  {
    props: { showChapterList: true, chapters: [{ title: 'One', startTime: 0 }] },
    run: async ({ s, q, press, click }) => {
      let focused = 0;
      q('.chapters-button').focus = () => {
        focused++;
      };
      await click('.chapters-button');
      await press('', 'Escape');
    },
    code: "let focused = 0;\nq('.chapters-button').focus = () => {\n  focused++;\n};\nawait click('.chapters-button');\nawait press('', 'Escape');",
  },
);
