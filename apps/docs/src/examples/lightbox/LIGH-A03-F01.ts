import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A03-F01',
  'Arrows and counter',
  'Arrows move through the set, a counter shows the place, and loop wraps.',
  {
    setup: ({ s, log, button }) => {
      button('Toggle loop', () => {
        s.loop = !s.loop;
        log(`loop: ${s.loop}`);
      });
    },
    code: "button('Toggle loop', () => { s.loop = !s.loop; log(`loop: ${s.loop}`); });",
  },
);
