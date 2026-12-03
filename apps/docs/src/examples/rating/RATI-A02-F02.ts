import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A02-F02',
  'Sentiment scale',
  'Shows the matching sentiment label and emits war-change.',
  [check('labels', 'Show label', true)],
  [['show-label', true]],
  {
    configure: (values) => (values.labels ? [['show-label', true]] : []),
    props: () => ({
      tooltips: ['Very Poor', 'Poor', 'Okay', 'Good', 'Excellent'],
    }),
  },
);
