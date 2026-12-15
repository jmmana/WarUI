import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A05-F11',
  'Undo and redo of layout changes',
  'undo() and redo() walk through resizes, collapses and moves.',
  {
    setup: ({ s, log, button }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      button('Move', async () => {
        s.nudge(0, 70);
        await s.updateComplete;
        sizes();
      });
      button('Undo', async () => {
        await s.undo();
        await s.updateComplete;
        sizes();
      });
      button('Redo', async () => {
        await s.redo();
        await s.updateComplete;
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\nbutton('Move', async () => { s.nudge(0, 70); await s.updateComplete; sizes(); });\nbutton('Undo', async () => { await s.undo(); await s.updateComplete; sizes(); });\nbutton('Redo', async () => { await s.redo(); await s.updateComplete; sizes(); });",
  },
);
