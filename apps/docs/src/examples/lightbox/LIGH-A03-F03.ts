import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A03-F03',
  'Swipe and drag navigation',
  'Dragging sideways past the threshold changes the slide.',
  {
    attributes: [
      ['mode', 'dock'],
      ['drag-threshold', '50'],
    ],
    setup: ({ s, log }) => {
      s.addEventListener('war-gesture', (event) =>
        log((event as CustomEvent).detail),
      );
    },
    code: "s.addEventListener('war-gesture', (event) => log((event as CustomEvent).detail));",
  },
);
