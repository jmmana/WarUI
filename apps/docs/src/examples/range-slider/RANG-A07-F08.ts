import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A07-F08',
  'Tooltips and hover content',
  'Value bubbles appear on focus and hover and close with Escape.',
  {
    attributes: [
      ['label', 'Tooltips'],
      ['value', '20,80'],
    ],
    setup: ({ s, button }) => {
      button('Focus (Escape closes)', () => s.focusThumb(0));
      button('Only on focus', () => {
        s.showOnFocus = true;
      });
    },
    code: "button('Focus (Escape closes)', () => s.focusThumb(0));\nbutton('Only on focus', () => { s.showOnFocus = true; });",
  },
);
