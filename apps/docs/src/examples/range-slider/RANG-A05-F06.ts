import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A05-F06',
  'Filter integration and debounce',
  'war-change waits for a pause, so a filter query runs once.',
  {
    attributes: [
      ['label', 'Price'],
      ['value', '20,80'],
      ['debounce', '500'],
    ],
    setup: ({ s, log, button }) => {
      let queries = 0;
      s.addEventListener('war-change', () => log(`query ${++queries}`));
      button('Three quick changes', () => {
        s.setRange(10, 90);
        s.setRange(15, 85);
        s.setRange(20, 70);
      });
    },
    code: "let queries = 0;\ns.addEventListener('war-change', () => log(`query ${++queries}`));\nbutton('Three quick changes', () => { s.setRange(10, 90); s.setRange(15, 85); s.setRange(20, 70); });",
  },
);
