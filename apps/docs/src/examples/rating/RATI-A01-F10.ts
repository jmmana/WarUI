import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A01-F10',
  'null and undefined props',
  'Null or missing optional props never render the strings null or undefined.',
  [check('empty', 'Set optional props to null', false)],
  [['default-value', '3']],
  {
    configure: () => [['default-value', '3']],
    props: (values) =>
      values.empty
        ? { value: null, max: null, tooltips: null, label: null }
        : {},
  },
);
