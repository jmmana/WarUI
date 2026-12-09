import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A11-F02',
  'Large data sets',
  'A splitter with a hundred panes still lays out.',
  {
    setup: ({ s, log, button }) => {
      button('100 panes', async () => {
        s.replaceChildren();
        const start = performance.now();
        s.panes = Array.from({ length: 100 }, (_, i) => ({
          text: String(i + 1),
        }));
        await s.updateComplete;
        log(
          `${s.getState().pixels.length} panes in ${Math.round(performance.now() - start)}ms`,
        );
      });
    },
    code: "button('100 panes', async () => { s.replaceChildren(); const start = performance.now(); s.panes = Array.from({ length: 100 }, (_, i) => ({ text: String(i + 1) })); await s.updateComplete; log(`${s.getState().pixels.length} panes in ${Math.round(performance.now() - start)}ms`); });",
  },
);
