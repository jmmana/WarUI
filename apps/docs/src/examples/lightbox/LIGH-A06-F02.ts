import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A06-F02',
  'Lazy loading and placeholders',
  'A placeholder shows while the media loads lazily.',
  {
    setup: ({ s, log, button, picture }) => {
      s.items = [
        {
          src: picture('Loaded', 160, 2400),
          placeholder: picture('Loading…', 0, 80),
          alt: 'Lazy picture',
        },
      ];
      s.addEventListener('war-load', (event) =>
        log((event as CustomEvent).detail),
      );
      button('Eager loading', () => {
        s.lazy = false;
      });
    },
    code: "s.items = [{ src: picture('Loaded', 160, 2400), placeholder: picture('Loading…', 0, 80), alt: 'Lazy picture' }];\ns.addEventListener('war-load', (event) => log((event as CustomEvent).detail));\nbutton('Eager loading', () => { s.lazy = false; });",
  },
);
