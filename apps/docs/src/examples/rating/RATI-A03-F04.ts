import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A03-F04',
  'Interactive, readonly and disabled',
  'Selection works in interactive mode and user changes are blocked in readonly and disabled modes.',
  [
    choice('mode', 'mode', 'interactive', [
      'interactive',
      'readonly',
      'disabled',
    ]),
  ],
  [['default-value', '3']],
  {
    configure: (values) => [
      ['default-value', '3'],
      ...(values.mode === 'readonly' ? [['readonly', true] as const] : []),
      ...(values.mode === 'disabled' ? [['disabled', true] as const] : []),
    ],
    wire: (_element, out) => out('Try to select a rating'),
  },
);
