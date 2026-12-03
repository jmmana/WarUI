import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A02-F08',
  'Custom item labels',
  'The slider announces labels from getItemLabel.',
  [check('custom', 'Custom getItemLabel', true)],
  [['default-value', '3']],
  {
    configure: (values) => [['default-value', '3']],
    props: (values) => ({
      getItemLabel: values.custom
        ? (step: number, max: number) => `${step} of ${max} points`
        : null,
    }),
  },
);
