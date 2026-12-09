import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A01-F01',
  'Two panes with a divider',
  'Two children become two panes with a draggable divider between them.',
  {
    setup: ({ s, log, button }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      button('Read sizes', sizes);
      button('Move 50px', async () => {
        s.nudge(0, 50);
        await s.updateComplete;
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\nbutton('Read sizes', sizes);\nbutton('Move 50px', async () => { s.nudge(0, 50); await s.updateComplete; sizes(); });",
  },
);
