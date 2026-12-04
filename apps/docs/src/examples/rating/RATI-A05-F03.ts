import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A05-F03',
  'Focus-visible ring on rating items',
  'Tab or arrow keys show a crisp focus ring; clicking with the mouse leaves no stuck outline.',
  [
    check('readonly', 'Read-only', false),
    check('disabled', 'Disabled', false),
  ],
  [
    ['aria-label', 'Focus ring demo'],
    ['default-value', '3'],
  ],
  {
    configure: () => [
      ['aria-label', 'Focus ring demo'],
      ['default-value', '3'],
    ],
    props: (values) => ({
      readonly: Boolean(values['readonly']),
      disabled: Boolean(values['disabled']),
    }),
  },
);
