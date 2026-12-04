import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A08-F10',
  'Bundle composition and dependency audit',
  'Reports 0 third-party runtime dependencies and clean ESM subpath exports.',
  [
    choice('view', 'bundle breakdown', 'dependencies', [
      'dependencies',
      'entry points',
    ]),
  ],
  [['default-value', '3']],
  {
    configure: () => [['default-value', '3']],
    wire: (element, out, values) => {
      out(
        values.view === 'entry points'
          ? 'entry: @warlockcode/warui/components/rating/war-rating.js | pure: rating-value.js, rating-locale.js'
          : 'third-party runtime dependencies: 0 | platform: lit | license: Apache-2.0',
      );
    },
  },
);
