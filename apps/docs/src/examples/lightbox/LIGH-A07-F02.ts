import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A07-F02',
  'Keyboard map',
  'Each key logs its action and the panel lists them.',
  {
    attributes: [
      ['mode', 'dock'],
      ['show-keymap', true],
    ],
    setup: ({ s, log }) => {
      s.addEventListener('war-keymap', (event) =>
        log((event as CustomEvent).detail),
      );
    },
    code: "s.addEventListener('war-keymap', (event) => log((event as CustomEvent).detail));",
  },
);
