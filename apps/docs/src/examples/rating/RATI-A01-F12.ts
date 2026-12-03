import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A01-F12',
  'No layout shift',
  'Changing the value or toggling the label keeps the item and label box sizes constant.',
  [check('showLabel', 'show-label', true)],
  [['show-label', true]],
  {
    configure: (values) => [
      ['default-value', '3'],
      ...(values.showLabel ? ([['show-label', true]] as const) : []),
    ],
  },
);
