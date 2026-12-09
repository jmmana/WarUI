import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A01-F09',
  'Programmatic layout control',
  'setSizes, resizePane, equalize, collapse and expand change the layout from code.',
  {
    setup: ({ s, log, button }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      button('resizePane(0, "200px")', async () => {
        s.resizePane(0, '200px');
        await s.updateComplete;
        sizes();
      });
      button('equalize()', async () => {
        s.equalize();
        await s.updateComplete;
        sizes();
      });
      button('collapse(0)', async () => {
        s.collapse(0);
        await s.updateComplete;
        sizes();
      });
      button('expand(0)', async () => {
        s.expand(0);
        await s.updateComplete;
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\nbutton('resizePane(0, \"200px\")', async () => { s.resizePane(0, '200px'); await s.updateComplete; sizes(); });\nbutton('equalize()', async () => { s.equalize(); await s.updateComplete; sizes(); });\nbutton('collapse(0)', async () => { s.collapse(0); await s.updateComplete; sizes(); });\nbutton('expand(0)', async () => { s.expand(0); await s.updateComplete; sizes(); });",
  },
);
