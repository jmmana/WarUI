import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A06-F03',
  'Density presets',
  'Adjusts item spacing and density rhythm cleanly across presets.',
  [choice('density', 'density', 'comfortable', ['compact', 'comfortable', 'spacious'])],
  [
    ['density', 'comfortable'],
    ['default-value', '3'],
  ],
  {
    configure: (values) => [
      ['density', String(values.density)],
      ['default-value', '3'],
    ],
  },
);
