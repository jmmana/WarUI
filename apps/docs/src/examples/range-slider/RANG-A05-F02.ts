import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A05-F02',
  'Required and error states',
  'Required and error messages appear and mark the control invalid.',
  {
    attributes: [
      ['label', 'Price'],
      ['required', true],
      ['value', ''],
    ],
    setup: ({ s, log, button }) => {
      button('checkValidity()', () => log(s.checkValidity()));
      button('Set error', () => {
        s.error = 'The server rejected this range.';
      });
      button('Clear error', () => {
        s.error = '';
        s.value = [10, 20];
      });
    },
    code: "button('checkValidity()', () => log(s.checkValidity()));\nbutton('Set error', () => { s.error = 'The server rejected this range.'; });\nbutton('Clear error', () => { s.error = ''; s.value = [10, 20]; });",
  },
);
