import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A01-F08',
  'Per-step tooltips',
  'Each step uses its tooltips entry in the accessible value text; missing entries fall back to numbers.',
  [check('labels', 'Sentiment labels', true)],
  [
    ['show-label', true],
    ['default-value', '3'],
  ],
  {
    configure: () => [
      ['show-label', true],
      ['default-value', '3'],
    ],
    props: (values) => ({
      tooltips: values.labels
        ? ['Poor', 'Fair', 'Good', 'Very good', 'Excellent']
        : [],
    }),
  },
);
