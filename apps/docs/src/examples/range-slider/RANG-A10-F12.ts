import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A10-F12',
  'Testing utilities per framework',
  'setRange, stepBy, getState and eventLog let a test act and assert without pointer math.',
  {
    attributes: [
      ['label', 'Under test'],
      ['value', '20,80'],
      ['data-testid', 'under-test'],
    ],
    setup: ({ s, log, button }) => {
      button('Arrange', () => s.setRange(10, 20));
      button('Act', () => s.stepBy(1, 5));
      button('Assert', () =>
        log(
          `${s.getState().raw.join() === '10,25' ? 'pass' : 'fail'}: ${s.getState().raw.join()}`,
        ),
      );
    },
    code: "button('Arrange', () => s.setRange(10, 20));\nbutton('Act', () => s.stepBy(1, 5));\nbutton('Assert', () => log(`${s.getState().raw.join() === '10,25' ? 'pass' : 'fail'}: ${s.getState().raw.join()}`));",
  },
);
