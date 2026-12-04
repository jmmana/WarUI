import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A05-F10',
  'Disabled state',
  'While disabled, aria-disabled is set, the rating leaves the tab order and no war-change is emitted.',
  [check('disabled', 'disabled', true)],
  [
    ['aria-label', 'Locked rating'],
    ['disabled', true],
  ],
  {
    configure: () => [['aria-label', 'Locked rating']],
    props: (values) => ({ disabled: Boolean(values['disabled']) }),
  },
);
