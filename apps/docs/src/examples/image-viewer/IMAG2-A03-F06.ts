import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A03-F06',
  'Preloading and caching',
  'The following images are loaded ahead.',
  {
    attributes: [['preload', '2']],
    setup: async ({ s, log, button }) => {
      button('Preloaded', async () => {
        await s.updateComplete;
        log(
          `${s.shadowRoot!.querySelectorAll('img[data-preload]').length} image(s) ahead`,
        );
      });
    },
    code: 'button(\'Preloaded\', async () => { await s.updateComplete; log(`${s.shadowRoot!.querySelectorAll("img[data-preload]").length} image(s) ahead`); });',
  },
);
