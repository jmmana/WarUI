import { check, choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A06-F12',
  'Unstyled pass-through mode',
  'Preserves rating selection, ARIA attributes, and war-change events while yielding default visual skinning.',
  [
    check('unstyled', 'unstyled', false),
    choice('value', 'Rating value', '2.5', ['0', '1', '2', '2.5', '3', '5']),
  ],
  [
    ['unstyled', true],
    ['allow-half', true],
    ['default-value', '2.5'],
  ],
  {
    configure: (values) => [
      ['allow-half', true],
      ['default-value', String(values.value)],
      ...(values.unstyled ? ([['unstyled', true]] as const) : []),
    ],
  },
);
