import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A11-F08',
  'Empty, loading and invalid data states',
  'Loading and empty have their own states and invalid sizes fall back to shares.',
  {
    setup: ({ s, log, button }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      const panes = [...s.children];
      button('Loading', () => {
        s.loading = true;
      });
      button('Empty', () => {
        s.loading = false;
        s.replaceChildren();
      });
      button('Invalid sizes', async () => {
        s.replaceChildren(...panes);
        s.setSizes(['abc', '-50px']);
        await new Promise((done) => setTimeout(done, 80));
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\nconst panes = [...s.children];\nbutton('Loading', () => { s.loading = true; });\nbutton('Empty', () => { s.loading = false; s.replaceChildren(); });\nbutton('Invalid sizes', async () => { s.replaceChildren(...panes); s.setSizes(['abc', '-50px']); await new Promise((done) => setTimeout(done, 80)); sizes(); });",
  },
);
