import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A11-F07',
  'Error boundaries and recovery',
  'A failing adapter or handler is contained; the element reports it and keeps working.',
  {
    setup: async ({ s, log, button }) => {
      button('Broken adapter', async () => {
        s.adapter = () => {
          throw new Error('bad shape');
        };
        s.requestUpdate();
        await new Promise((done) => setTimeout(done, 10));
        log(`still shows ${s.shown.length} images`);
      });
    },
    code: "button('Broken adapter', async () => { s.adapter = () => { throw new Error('bad shape'); }; s.requestUpdate(); await new Promise((done) => setTimeout(done, 10)); log(`still shows ${s.shown.length} images`); });",
  },
);
