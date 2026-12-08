import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A04-F04',
  'Zoom limits and resolution awareness',
  'Zoom stops at the limits and swaps in a sharper file when close.',
  {
    attributes: [
      ['mode', 'dock'],
      ['min-zoom', '1'],
      ['max-zoom', '3'],
    ],
    setup: ({ s, log, button, picture }) => {
      s.items = [
        {
          src: picture('Preview', 140, 400),
          zoomSrc: picture('Full detail', 140, 3200),
          alt: 'Sharpens when zoomed',
        },
      ];
      button('zoomTo(10)', () => {
        s.open();
        s.zoomTo(10);
        log(`stopped at ${s.zoomLevel}`);
      });
      button('Fit', () => s.resetView());
    },
    code: "s.items = [{ src: picture('Preview', 140, 400), zoomSrc: picture('Full detail', 140, 3200), alt: 'Sharpens when zoomed' }];\nbutton('zoomTo(10)', () => { s.open(); s.zoomTo(10); log(`stopped at ${s.zoomLevel}`); });\nbutton('Fit', () => s.resetView());",
  },
);
