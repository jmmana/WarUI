import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A11-F08',
  'Empty, loading and invalid data states',
  'Empty, loading and invalid states each show their own content.',
  {
    attributes: [
      ['label', 'States'],
      ['value', '20,80'],
      ['empty-content', 'No prices to filter'],
    ],
    setup: ({ s, button }) => {
      button('Empty', () => {
        s.data = [];
      });
      button('Loading', () => {
        s.data = null;
        s.loading = true;
      });
      button('Invalid', () => {
        s.loading = false;
        s.data = null;
        s.error = 'Bad data';
      });
      button('Normal', () => {
        s.loading = false;
        s.data = null;
        s.error = '';
      });
    },
    code: "button('Empty', () => { s.data = []; });\nbutton('Loading', () => { s.data = null; s.loading = true; });\nbutton('Invalid', () => { s.loading = false; s.data = null; s.error = 'Bad data'; });\nbutton('Normal', () => { s.loading = false; s.data = null; s.error = ''; });",
  },
);
