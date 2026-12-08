import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A11-F11',
  'Deterministic output and fake time',
  'A fake clock and fixed locale give the same output every run.',
  {
    attributes: [
      ['label', 'Deterministic'],
      ['locale', 'en-US'],
      ['multiple', true],
    ],
    setup: ({ s, log, button }) => {
      s.clock = () => 1_000_000;
      button('Select', () => {
        s.select('apple');
        log(s.eventLog.slice(-2).map((e) => `${e.type}@${e.at}`));
        log(s.describe());
      });
    },
    code: "s.clock = () => 1_000_000;\nbutton('Select', () => { s.select('apple'); log(s.eventLog.slice(-2).map((e) => `${e.type}@${e.at}`)); log(s.describe()); });",
  },
);
