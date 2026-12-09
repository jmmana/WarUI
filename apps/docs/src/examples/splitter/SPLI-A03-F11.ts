import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A03-F11',
  'Linked layouts across views',
  'Splitters with the same link name keep the same layout.',
  {
    setup: ({ s, stage, log, button, make }) => {
      s.link = `views-${stage.className}`;
      const other = make({ link: s.link });
      button('Move the first', async () => {
        s.nudge(0, 80);
        await other.updateComplete;
        log(
          `first ${s.getState().percent.join('|')} second ${other.getState().percent.join('|')}`,
        );
      });
    },
    code: "s.link = `views-${stage.className}`;\nconst other = make({ link: s.link });\nbutton('Move the first', async () => { s.nudge(0, 80); await other.updateComplete; log(`first ${s.getState().percent.join('|')} second ${other.getState().percent.join('|')}`); });",
  },
);
