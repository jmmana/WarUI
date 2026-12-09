import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A11-F01',
  'Rendering cost and frame budget',
  'getDiagnostics() reports the render count and the last render time.',
  {
    setup: ({ s, log, button }) => {
      button('Move 20 times', async () => {
        for (let i = 0; i < 20; i++) {
          s.nudge(0, i % 2 ? 5 : -5);
          await s.updateComplete;
        }
        log(s.getDiagnostics());
      });
    },
    code: "button('Move 20 times', async () => { for (let i = 0; i < 20; i++) { s.nudge(0, i % 2 ? 5 : -5); await s.updateComplete; } log(s.getDiagnostics()); });",
  },
);
