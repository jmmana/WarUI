import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A02-F01',
  'Review display and input',
  'Read-only aggregate stays locked while the interactive rating emits war-change.',
  [check('readonly', 'Readonly input', false)],
  [
    ['allow-half', true],
    ['readonly', true],
    ['default-value', '4.5'],
  ],
  {
    configure: (values) =>
      values.readonly
        ? [
            ['allow-half', true],
            ['readonly', true],
            ['default-value', '4.5'],
          ]
        : [['allow-half', true]],
  },
);
