import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A05-F07',
  'Contrast on items and labels',
  'Switch the colour scheme; active and inactive items, the label and the focus ring use --war-* tokens in both.',
  [choice('theme', 'theme', 'light', ['light', 'dark'])],
  [
    ['aria-label', 'Contrast demo'],
    ['default-value', '3'],
    ['show-label', true],
  ],
  {
    configure: () => [
      ['aria-label', 'Contrast demo'],
      ['default-value', '3'],
      ['show-label', true],
    ],
    props: (values) => ({
      style: `color-scheme:${String(values['theme'])}`,
    }),
  },
);
