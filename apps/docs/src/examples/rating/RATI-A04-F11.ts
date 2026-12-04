import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A04-F11',
  'Icon, size and theme combinations',
  'Renders every combination cleanly with clear contrast and selection state.',
  [
    choice('icon', 'icon', 'star', ['star', 'heart', 'thumb', 'circle']),
    choice('size', 'size', 'md', ['sm', 'md', 'lg']),
    choice('theme', 'theme', 'light', ['light', 'dark']),
  ],
  [
    ['icon', 'star'],
    ['size', 'md'],
    ['theme', 'light'],
  ],
  {
    configure: (values) => [
      ['icon', String(values.icon)],
      ['size', String(values.size)],
      ['theme', String(values.theme)],
      ['value', '3'],
    ],
  },
);
