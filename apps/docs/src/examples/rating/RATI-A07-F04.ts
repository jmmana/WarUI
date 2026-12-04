import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A07-F04',
  'Locale-aware numeric readout',
  'The readout uses the locale decimal separator while value and war-change detail.value stay numbers.',
  [choice('locale', 'locale', 'de-DE', ['en-US', 'de-DE', 'fr-FR'])],
  [
    ['locale', 'de-DE'],
    ['default-value', '4.5'],
    ['allow-half', true],
    ['show-label', true],
  ],
  {
    configure: (values) => [
      ['locale', String(values.locale ?? 'de-DE')],
      ['default-value', '4.5'],
      ['allow-half', true],
      ['show-label', true],
    ],
  },
);
