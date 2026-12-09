import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A01-F04',
  'Placeholders and loading states',
  'A loading note shows until the image has loaded.',
  {
    setup: async ({ s, log, button }) => {
      button('Load a new picture', async () => {
        s.ready = false;
        s.items = [
          { src: `${s.items[0]!.src}#${Date.now()}`, alt: 'Reloaded' },
        ];
        await s.updateComplete;
        log(
          s
            .shadowRoot!.querySelector('[part=placeholder]')
            ?.textContent?.trim() ?? 'loaded',
        );
      });
    },
    code: "button('Load a new picture', async () => { s.ready = false; s.items = [{ src: `${s.items[0]!.src}#${Date.now()}`, alt: 'Reloaded' }]; await s.updateComplete; log(s.shadowRoot!.querySelector('[part=placeholder]')?.textContent?.trim() ?? 'loaded'); });",
  },
);
