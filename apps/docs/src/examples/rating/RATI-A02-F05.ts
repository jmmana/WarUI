import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A02-F05',
  'Required and invalid',
  'Reflects aria-invalid and clears it on selection.',
  [check('invalid', 'Invalid', true)],
  [
    ['required', true],
    ['invalid', true],
  ],
  {
    configure: (values) => [
      ['required', true],
      ...(values.invalid ? ([['invalid', true]] as const) : []),
    ],
  },
);
