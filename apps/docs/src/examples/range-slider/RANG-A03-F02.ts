import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A03-F02',
  'Value tooltips and bubbles',
  'Bubbles show the value on hover, focus and drag, or always.',
  {
    setup: ({ s, button }) => {
      button('Always', () => {
        s.tooltip = 'always';
      });
      button('Never', () => {
        s.tooltip = 'never';
      });
      button('Custom text', () => {
        s.tooltip = 'always';
        s.tooltipFormat = (raw) => `${raw} pts`;
      });
    },
    code: "button('Always', () => { s.tooltip = 'always'; });\nbutton('Never', () => { s.tooltip = 'never'; });\nbutton('Custom text', () => { s.tooltip = 'always'; s.tooltipFormat = (raw) => `${raw} pts`; });",
  },
);
