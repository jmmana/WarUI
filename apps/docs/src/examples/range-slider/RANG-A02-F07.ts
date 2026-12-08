import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A02-F07',
  'Touch gestures and scrolling',
  'touch-action lets the page scroll vertically while a horizontal drag moves a thumb.',
  {
    attributes: [
      ['label', 'Touch'],
      ['value', '20,80'],
      ['touch-targets', 'large'],
    ],
    setup: ({ s, stage, button, el }) => {
      button('touch-action: pan-y', () => {
        s.touchAction = 'pan-y';
      });
      button('touch-action: none', () => {
        s.touchAction = 'none';
      });
      stage.append(
        el(
          'p',
          'On a touch screen swipe up on the track to scroll, sideways to drag.',
        ),
      );
    },
    code: "button('touch-action: pan-y', () => { s.touchAction = 'pan-y'; });\nbutton('touch-action: none', () => { s.touchAction = 'none'; });\nstage.append(el('p', 'On a touch screen swipe up on the track to scroll, sideways to drag.'));",
  },
);
