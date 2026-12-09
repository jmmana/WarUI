import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A02-F01',
  'Images and responsive sources',
  'srcset lets the browser pick a file for the screen; fit sets how it fills.',
  {
    setup: ({ s, log, button, picture }) => {
      s.items = [
        {
          src: picture('400 wide', 20, 400),
          srcset: `${picture('400 wide', 20, 400).replace(/ /g, '%20')} 400w, ${picture('1600 wide', 200, 1600).replace(/ /g, '%20')} 1600w`,
          sizes: '100vw',
          alt: 'Responsive picture',
        },
      ];
      for (const fit of ['contain', 'cover'] as const)
        button(fit, () => {
          s.fit = fit;
          s.open();
        });
      button('Which file loaded?', () => {
        const image =
          s.shadowRoot!.querySelector<HTMLImageElement>('img.media');
        log(`natural width: ${image?.naturalWidth}`);
      });
    },
    code: "s.items = [{ src: picture('400 wide', 20, 400), srcset: `${picture('400 wide', 20, 400).replace(/ /g, '%20')} 400w, ${picture('1600 wide', 200, 1600).replace(/ /g, '%20')} 1600w`, sizes: '100vw', alt: 'Responsive picture' }];\nfor (const fit of ['contain', 'cover'] as const) button(fit, () => { s.fit = fit; s.open(); });\nbutton('Which file loaded?', () => { const image = s.shadowRoot!.querySelector<HTMLImageElement>('img.media'); log(`natural width: ${image?.naturalWidth}`); });",
  },
);
