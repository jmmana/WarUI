import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A01-F07',
  'Default and initial layout',
  'default-sizes sets the starting layout and reset() returns to it.',
  {
    setup: ({ s, log, button }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      s.defaultSizes = ['25%', '75%'];
      s.setSizes(['25%', '75%']);
      button('Move', async () => {
        s.nudge(0, 150);
        await s.updateComplete;
        sizes();
      });
      button('reset()', async () => {
        s.reset();
        await s.updateComplete;
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.defaultSizes = ['25%', '75%'];\ns.setSizes(['25%', '75%']);\nbutton('Move', async () => { s.nudge(0, 150); await s.updateComplete; sizes(); });\nbutton('reset()', async () => { s.reset(); await s.updateComplete; sizes(); });",
  },
);
