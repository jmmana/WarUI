import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A06-F08',
  'Analytics-free usage hooks',
  'Local counters record usage; nothing leaves the page.',
  {
    setup: ({ s, log, button }) => {
      s.addEventListener('war-interaction', (event) =>
        log((event as CustomEvent).detail),
      );
      button('getStats()', () => log(s.getStats()));
    },
    code: "s.addEventListener('war-interaction', (event) => log((event as CustomEvent).detail));\nbutton('getStats()', () => log(s.getStats()));",
  },
);
