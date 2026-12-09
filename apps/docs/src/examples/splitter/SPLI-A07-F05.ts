import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A07-F05',
  'Data as text alternative',
  'text-alternative="visible" lists every pane with its size.',
  {
    attributes: [['text-alternative', 'visible']],
    setup: ({ s, log, button }) => {
      button('Move', () => {
        s.nudge(0, 50);
      });
      button('describe()', () => log(s.describe()));
    },
    code: "button('Move', () => { s.nudge(0, 50); });\nbutton('describe()', () => log(s.describe()));",
  },
);
