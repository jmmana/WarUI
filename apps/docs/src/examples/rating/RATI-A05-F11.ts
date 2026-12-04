import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A05-F11',
  'Keyboard activation with Enter and Space',
  'Hover or focus the rating and press Enter or Space to commit it; on the selected value it clears when allow-clear is on.',
  [check('allow-clear', 'allow-clear', true)],
  [
    ['aria-label', 'Activation demo'],
    ['default-value', '3'],
  ],
  {
    configure: () => [
      ['aria-label', 'Activation demo'],
      ['default-value', '3'],
    ],
    props: (values) => ({ allowClear: Boolean(values['allow-clear']) }),
  },
);
