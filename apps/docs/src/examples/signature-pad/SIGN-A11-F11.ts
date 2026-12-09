import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A11-F11',
  'Deterministic output and fake time',
  'With an injected clock and a fixed locale the output is repeatable.',
  {
    setup: ({ s, log, button }) => {
      s.clock = () => 1000;
      s.locale = 'en-US';
      button('Sign', () => {
        s.addStroke([
          [60, 130],
          [120, 40],
          [180, 140],
          [260, 70],
          [340, 120],
          [420, 90],
        ]);
        log(JSON.stringify(s.getEventLog().at(-1)));
      });
    },
    code: "s.clock = () => 1000;\ns.locale = 'en-US';\nbutton('Sign', () => { s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]); log(JSON.stringify(s.getEventLog().at(-1))); });",
  },
);
