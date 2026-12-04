import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A06-F07',
  'Icon presets',
  'Switches rating symbol cleanly while preserving selection and war-change events.',
  [
    choice('icon', 'icon', 'star', ['star', 'heart', 'thumb', 'circle']),
    choice('value', 'Rating value', '3', ['0', '1', '2', '3', '4', '5']),
  ],
  [
    ['icon', 'star'],
    ['default-value', '3'],
  ],
  {
    configure: (values) => [
      ['icon', String(values.icon)],
      ['default-value', String(values.value)],
    ],
  },
);
