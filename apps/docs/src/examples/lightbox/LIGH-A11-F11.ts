import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A11-F11',
  'Deterministic output and fake time',
  'A fake clock and fixed locale give the same output every run.',
  {
    attributes: [
      ['mode', 'dock'],
      ['locale', 'en-US'],
    ],
    setup: ({ s, log, button }) => {
      s.clock = () => 1_000_000;
      button('Open and move', () => {
        s.open(0);
        s.next();
        log(s.eventLog.slice(-3).map((e) => `${e.type}@${e.at}`));
        log(s.describe());
      });
    },
    code: "s.clock = () => 1_000_000;\nbutton('Open and move', () => { s.open(0); s.next(); log(s.eventLog.slice(-3).map((e) => `${e.type}@${e.at}`)); log(s.describe()); });",
  },
);
