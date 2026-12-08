import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A09-F11',
  'Pseudo-locale and layout testing',
  'The pseudo-locale expands strings to expose layout problems.',
  {
    attributes: [
      ['mode', 'dock'],
      ['show-keymap', true],
    ],
    setup: ({ s, button }) => {
      button('Toggle pseudo-locale', () => {
        s.pseudoLocale = !s.pseudoLocale;
        s.open();
      });
    },
    code: "button('Toggle pseudo-locale', () => { s.pseudoLocale = !s.pseudoLocale; s.open(); });",
  },
);
