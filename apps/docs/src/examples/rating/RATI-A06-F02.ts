import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A06-F02',
  'Automatic auto, light, dark and high-contrast themes',
  'Adapts active/inactive icon styling and labels cleanly across every theme.',
  [
    choice('theme', 'theme', 'auto', ['auto', 'light', 'dark', 'high-contrast']),
    choice('value', 'Rating value', '4', ['0', '1', '2', '3', '4', '5']),
  ],
  [
    ['theme', 'auto'],
    ['default-value', '4'],
    ['show-label', true],
  ],
  {
    configure: (values) => [
      ['theme', String(values.theme)],
      ['default-value', String(values.value)],
      ['show-label', true],
    ],
  },
);
