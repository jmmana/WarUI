import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A07-F05',
  'Data as text alternative',
  'The slide is also available as text.',
  {
    attributes: [
      ['mode', 'dock'],
      ['text-alternative', 'visible'],
    ],
    setup: ({ s, log, button }) => {
      button('describe()', () => {
        s.open();
        log(s.describe());
      });
    },
    code: "button('describe()', () => { s.open(); log(s.describe()); });",
  },
);
