import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

const samples: Readonly<Record<string, string>> = {
  ja: '非常に良い、おすすめです',
  hi: 'बहुत अच्छा, अनुशंसित',
  de: 'Äußerst gut, übersichtlich',
  en: 'Very good, recommended',
};

export default ratingExample(
  'RATI-A07-F07',
  'CJK, Indic and accented typography',
  'Labels in Japanese, Hindi, German and English render without vertical clipping and keep the item spacing.',
  [choice('lang', 'language sample', 'ja', Object.keys(samples))],
  [
    ['default-value', '3'],
    ['show-label', true],
  ],
  {
    configure: (values) => [
      ['locale', String(values.lang ?? 'ja')],
      ['default-value', '3'],
      ['show-label', true],
    ],
    props: (values) => ({
      tooltips: ['', '', samples[String(values.lang)] ?? samples.ja],
    }),
  },
);
