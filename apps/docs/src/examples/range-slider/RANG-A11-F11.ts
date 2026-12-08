import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A11-F11',
  'Deterministic output and fake time',
  'A fake clock and a fixed locale give the same output every run.',
  {
    attributes: [
      ['label', 'Deterministic'],
      ['value', '1000,2000'],
      ['max', '5000'],
      ['locale', 'en-US'],
    ],
    setup: ({ s, log, button }) => {
      s.clock = () => 1_000_000;
      button('Change', () => {
        s.setRange(1500, 2500);
        log(s.eventLog.slice(-2).map((e) => `${e.type}@${e.at}`));
        log(s.describe());
      });
    },
    code: "s.clock = () => 1_000_000;\nbutton('Change', () => { s.setRange(1500, 2500); log(s.eventLog.slice(-2).map((e) => `${e.type}@${e.at}`)); log(s.describe()); });",
  },
);
