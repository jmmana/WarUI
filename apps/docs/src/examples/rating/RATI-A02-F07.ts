import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A02-F07',
  'Repeated value changes',
  'Every transition updates the rating and the log cleanly.',
  [choice('step', 'Value', '0', ['0', '1.5', '3', '4.5', '5'])],
  [['allow-half', true]],
  {
    configure: (values) => [['allow-half', true]],
    props: (values) => ({ value: Number(values.step) }),
  },
);
