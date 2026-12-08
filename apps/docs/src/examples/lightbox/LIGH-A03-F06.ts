import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A03-F06',
  'Preloading neighbours',
  'Neighbouring pictures load ahead and the cache is capped.',
  {
    attributes: [
      ['mode', 'dock'],
      ['preload', '2'],
      ['cache-size', '3'],
    ],
    setup: ({ s, log, button }) => {
      button('Next and show cache', () => {
        s.open();
        s.next();
        log(`${s.preloaded.length} pictures held ready`);
      });
    },
    code: "button('Next and show cache', () => { s.open(); s.next(); log(`${s.preloaded.length} pictures held ready`); });",
  },
);
