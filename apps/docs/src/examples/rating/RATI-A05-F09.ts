import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A05-F09',
  'Read-only semantics',
  'While readonly is on, clicks and keys change nothing and no war-change is emitted; aria-readonly is exposed.',
  [check('readonly', 'readonly', true)],
  [
    ['aria-label', 'Average score'],
    ['value', '4'],
    ['readonly', true],
  ],
  {
    configure: () => [['aria-label', 'Average score']],
    props: (values) => ({ value: 4, readonly: Boolean(values['readonly']) }),
  },
);
