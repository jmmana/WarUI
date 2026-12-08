import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A07-F12',
  'Descriptions of change over time',
  'Movement since opening is summarised in words.',
  {
    attributes: [
      ['mode', 'dock'],
      ['change-summary', true],
    ],
    setup: ({ s, log, button }) => {
      button('Move twice', () => {
        s.open(0);
        s.next();
        s.next();
        log(s.describeChanges());
      });
    },
    code: "button('Move twice', () => { s.open(0); s.next(); s.next(); log(s.describeChanges()); });",
  },
);
