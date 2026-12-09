import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A10-F01',
  'Plain JavaScript usage',
  'Children become panes; properties and events are plain DOM.',
  {
    setup: ({ s, log, button }) => {
      button('nudge(0, 40)', () => {
        s.nudge(0, 40);
      });
      button('Read', () => log(s.getState().pixels.join('|')));
    },
    code: "button('nudge(0, 40)', () => { s.nudge(0, 40); });\nbutton('Read', () => log(s.getState().pixels.join('|')));",
  },
);
