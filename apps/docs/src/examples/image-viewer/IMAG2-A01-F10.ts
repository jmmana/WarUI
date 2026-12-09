import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A01-F10',
  'Responsive source selection',
  'srcset lets the browser pick the file that suits the screen.',
  {
    setup: async ({ s, log, button }) => {
      const image = () =>
        s.shadowRoot!.querySelector<HTMLImageElement>('[part=image]')!;
      const wide = s.items[0]!.src;
      s.items = [
        {
          src: wide,
          alt: 'Responsive',
          srcset: `${wide} 800w, ${s.items[1]!.src} 1600w`,
        },
      ];
      button('Which file', async () => {
        await s.updateComplete;
        log(
          `using candidate ${image().currentSrc === wide ? '800w' : '1600w'}`,
        );
      });
    },
    code: "const image = () => s.shadowRoot!.querySelector<HTMLImageElement>('[part=image]')!;\nconst wide = s.items[0]!.src;\ns.items = [{ src: wide, alt: 'Responsive', srcset: `${wide} 800w, ${s.items[1]!.src} 1600w` }];\nbutton('Which file', async () => { await s.updateComplete; log(`using candidate ${image().currentSrc === wide ? \"800w\" : \"1600w\"}`); });",
  },
);
