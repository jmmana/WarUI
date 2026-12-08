import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A04-F01',
  'Zoom by wheel, pinch and double-tap',
  'The wheel, a pinch or a double click zooms around the pointer.',
  {
    setup: ({ s, log }) => {
      s.addEventListener('war-zoom-change', (event) =>
        log((event as CustomEvent).detail),
      );
    },
    code: "s.addEventListener('war-zoom-change', (event) => log((event as CustomEvent).detail));",
  },
);
