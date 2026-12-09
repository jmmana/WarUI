import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A11-F03',
  'Incremental updates and animation',
  'Changing images updates the same nodes.',
  {
    setup: async ({ s, log, button }) => {
      const image = () =>
        s.shadowRoot!.querySelector<HTMLImageElement>('[part=image]')!;
      button('Next and compare', async () => {
        await s.updateComplete;
        const before = image();
        s.loop = true;
        s.next();
        await s.updateComplete;
        log(`image node reused: ${before === image()}`);
      });
    },
    code: "const image = () => s.shadowRoot!.querySelector<HTMLImageElement>('[part=image]')!;\nbutton('Next and compare', async () => { await s.updateComplete; const before = image(); s.loop = true; s.next(); await s.updateComplete; log(`image node reused: ${before === image()}`); });",
  },
);
