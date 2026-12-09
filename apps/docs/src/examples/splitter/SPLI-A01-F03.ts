import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A01-F03',
  'Horizontal and vertical orientation',
  'orientation places the panes side by side or stacked.',
  {
    setup: ({ s, log, button }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      for (const orientation of ['horizontal', 'vertical'] as const)
        button(orientation, async () => {
          s.orientation = orientation;
          await new Promise((done) => setTimeout(done, 100));
          sizes();
        });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\nfor (const orientation of ['horizontal', 'vertical'] as const) button(orientation, async () => { s.orientation = orientation; await new Promise((done) => setTimeout(done, 100)); sizes(); });",
  },
);
