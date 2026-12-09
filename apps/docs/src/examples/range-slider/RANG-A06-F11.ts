import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A06-F11',
  'Testing and debugging helpers',
  'getState and eventLog show what a test would read.',
  {
    attributes: [
      ['label', 'Debug'],
      ['value', '20,80'],
      ['data-testid', 'price'],
    ],
    setup: ({ s, log, button }) => {
      button('getState()', () => log(s.getState()));
      button('eventLog', () => log(s.eventLog.map((e) => e.type)));
    },
    code: "button('getState()', () => log(s.getState()));\nbutton('eventLog', () => log(s.eventLog.map((e) => e.type)));",
  },
);
