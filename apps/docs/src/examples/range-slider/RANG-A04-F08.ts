import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A04-F08',
  'Disabled, read-only and loading states',
  'Disabled, read-only and loading states look and behave differently.',
  {
    setup: ({ s, button }) => {
      button('Disabled', () => {
        s.disabled = !s.disabled;
      });
      button('Read only', () => {
        s.readOnly = !s.readOnly;
      });
      button('Loading', () => {
        s.loading = !s.loading;
      });
    },
    code: "button('Disabled', () => { s.disabled = !s.disabled; });\nbutton('Read only', () => { s.readOnly = !s.readOnly; });\nbutton('Loading', () => { s.loading = !s.loading; });",
  },
);
