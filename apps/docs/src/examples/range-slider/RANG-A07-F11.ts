import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A07-F11',
  'Touch and magnification',
  'Larger targets and sizes keep the layout usable when zoomed.',
  {
    setup: ({ s, button }) => {
      button('Large targets', () => {
        s.touchTargets = 'large';
      });
      button('Comfortable', () => {
        s.touchTargets = 'comfortable';
      });
      button('Font x2', () => {
        s.fontScale = 2;
      });
    },
    code: "button('Large targets', () => { s.touchTargets = 'large'; });\nbutton('Comfortable', () => { s.touchTargets = 'comfortable'; });\nbutton('Font x2', () => { s.fontScale = 2; });",
  },
);
