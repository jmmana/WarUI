import { check, choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A02-F09',
  'Cards and list rows',
  'Compact ratings fit cards and list rows without clipping.',
  [
    check('readonly', 'Readonly', false),
    choice('size', 'size', 'sm', ['sm', 'md']),
  ],
  [['size', 'sm']],
  {
    configure: (values) => [
      ['size', String(values.size)],
      ['default-value', '4'],
      ...(values.readonly ? ([['readonly', true]] as const) : []),
    ],
  },
);
