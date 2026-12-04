import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A05-F05',
  'Reduced motion: instant transitions',
  'Simulating reduced motion (animated=false) or the OS preference makes hover and fill changes instant.',
  [check('reduced', 'Simulate prefers-reduced-motion', true)],
  [
    ['aria-label', 'Motion demo'],
    ['animated', 'false'],
  ],
  {
    configure: () => [['aria-label', 'Motion demo']],
    props: (values) => ({ animated: !values['reduced'] }),
  },
);
