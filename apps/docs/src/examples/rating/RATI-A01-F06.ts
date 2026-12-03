import { ratingExample } from '../../lib/rating-example.js';
export default ratingExample(
  'RATI-A01-F06',
  'previousValue in war-change',
  'Every war-change detail carries value and previousValue; no event fires without a change.',
  [],
  [['default-value', '2']],
  {
    configure: () => [['default-value', '2']],
  },
);
