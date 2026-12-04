import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A05-F01',
  'Keyboard arrow-key rating selection',
  'Tab into the rating, then ArrowRight/ArrowLeft/ArrowUp/ArrowDown, Home and End update the value and emit war-change.',
  [
    check('allow-half', 'Half steps', false),
    check('allow-clear', 'Allow clear', true),
  ],
  [
    ['aria-label', 'Product quality'],
    ['max', '5'],
  ],
  {
    configure: () => [['aria-label', 'Product quality']],
    props: (values) => ({
      allowHalf: Boolean(values['allow-half']),
      allowClear: Boolean(values['allow-clear']),
    }),
  },
);
