import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A01-F08',
  'Single-thumb and range modes',
  'One component switches between range, single, at-least and at-most; the value shape follows.',
  {
    attributes: [
      ['label', 'Filter'],
      ['value', '30,70'],
    ],
    setup: ({ s, log, button }) => {
      for (const mode of ['range', 'single', 'at-least', 'at-most'] as const)
        button(mode, () => {
          s.mode = mode;
          void s.updateComplete.then(() => log(s.getState().value));
        });
    },
    code: "for (const mode of ['range', 'single', 'at-least', 'at-most'] as const) button(mode, () => { s.mode = mode; void s.updateComplete.then(() => log(s.getState().value)); });",
  },
);
