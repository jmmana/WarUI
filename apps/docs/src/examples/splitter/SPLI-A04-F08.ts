import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A04-F08',
  'Zoom and large text safety',
  'Sizes in rem grow with the text and nothing overflows at 200%.',
  {
    setup: ({ s, log, button }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      s.firstElementChild!.setAttribute('data-size', '10rem');
      button('200% text', async () => {
        s.fontScale = 2;
        await new Promise((done) => setTimeout(done, 150));
        s.requestUpdate();
        await s.updateComplete;
        sizes();
      });
      button('100%', async () => {
        s.fontScale = null;
        await new Promise((done) => setTimeout(done, 150));
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.firstElementChild!.setAttribute('data-size', '10rem');\nbutton('200% text', async () => { s.fontScale = 2; await new Promise((done) => setTimeout(done, 150)); s.requestUpdate(); await s.updateComplete; sizes(); });\nbutton('100%', async () => { s.fontScale = null; await new Promise((done) => setTimeout(done, 150)); sizes(); });",
  },
);
